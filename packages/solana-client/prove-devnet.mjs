import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import anchor from '@anchor-lang/core'
import { Connection, Keypair, PublicKey, SystemProgram, Transaction } from '@solana/web3.js'
import {
  ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_PROGRAM_ID, createMint, getAccount,
  getAssociatedTokenAddressSync, getOrCreateAssociatedTokenAccount, mintTo,
} from '@solana/spl-token'

const { AnchorProvider, BN, Program, Wallet, utils } = anchor
const rpc = 'https://api.devnet.solana.com'
const programId = new PublicKey('AuaJN5yYnswdxNh8PBiFf7w9HGU1Uv1mCB7T6f75C7rD')
const evidencePath = new URL('../../doc/evidencia-devnet.json', import.meta.url)
const connection = new Connection(rpc, 'confirmed')
assert.ok(process.env.PARCELA_DEVNET_KEYPAIR, 'Indica la ruta local de la cuenta de prueba en PARCELA_DEVNET_KEYPAIR.')
const payer = Keypair.fromSecretKey(Uint8Array.from(JSON.parse(await readFile(process.env.PARCELA_DEVNET_KEYPAIR, 'utf8'))))
const idl = JSON.parse(await readFile(new URL('../../target/idl/parcela.json', import.meta.url), 'utf8'))
assert.equal(idl.address, programId.toBase58())
const deployed = await connection.getAccountInfo(programId, 'confirmed')
assert.ok(deployed?.executable, 'Primero despliega el programa de Parcela en Devnet.')
const program = new Program(idl, new AnchorProvider(connection, new Wallet(payer), {
  commitment: 'confirmed',
  preflightCommitment: 'confirmed',
}))

let evidence
try {
  evidence = JSON.parse(await readFile(evidencePath, 'utf8'))
} catch (error) {
  if (error.code !== 'ENOENT') throw error
  evidence = {
    network: 'devnet',
    rpc,
    program: programId.toBase58(),
    payer: payer.publicKey.toBase58(),
    token: 'Token SPL de prueba creado para Parcela',
    decimals: 6,
    startedAt: new Date().toISOString(),
    goalId: Array.from(Keypair.generate().publicKey.toBytes().slice(0, 16)),
    operations: {},
  }
}
assert.equal(evidence.program, programId.toBase58())
assert.equal(evidence.payer, payer.publicKey.toBase58())
assert.equal(evidence.network, 'devnet')

async function save() {
  await mkdir(new URL('./', evidencePath), { recursive: true })
  await writeFile(evidencePath, JSON.stringify(evidence, null, 2) + '\n')
}

if (!evidence.mint) {
  const mint = await createMint(connection, payer, payer.publicKey, null, evidence.decimals)
  evidence.mint = mint.toBase58()
  await save()
}
const mint = new PublicKey(evidence.mint)
const { address: ownerToken } = await getOrCreateAssociatedTokenAccount(connection, payer, mint, payer.publicKey)
const [goal] = PublicKey.findProgramAddressSync([Buffer.from('goal'), payer.publicKey.toBuffer(), Buffer.from(evidence.goalId)], programId)
const vault = getAssociatedTokenAddressSync(mint, goal, true)
evidence.goal = goal.toBase58()
evidence.vault = vault.toBase58()
evidence.explorer = 'https://explorer.solana.com/address/' + evidence.program + '?cluster=devnet'
await save()

if (!evidence.operations.initialize && (await getAccount(connection, ownerToken)).amount < 10_000_000n) {
  await mintTo(connection, payer, mint, ownerToken, payer, 10_000_000n)
}

const accounts = {
  owner: payer.publicKey, mint, goal, vault,
  tokenProgram: TOKEN_PROGRAM_ID,
  associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
  systemProgram: SystemProgram.programId,
}

async function execute(name, instruction) {
  let operation = evidence.operations[name]
  if (!operation) {
    const block = await connection.getLatestBlockhash('confirmed')
    const transaction = new Transaction({ feePayer: payer.publicKey, ...block }).add(instruction)
    transaction.sign(payer)
    const raw = transaction.serialize()
    operation = {
      signature: utils.bytes.bs58.encode(transaction.signature),
      rawTransaction: raw.toString('base64'),
      blockhash: block.blockhash,
      lastValidBlockHeight: block.lastValidBlockHeight,
      explorer: 'https://explorer.solana.com/tx/' + utils.bytes.bs58.encode(transaction.signature) + '?cluster=devnet',
    }
    evidence.operations[name] = operation
    await save()
  }
  const { value: [status] } = await connection.getSignatureStatuses([operation.signature], { searchTransactionHistory: true })
  if (status?.err) throw new Error(name + ' falló en Devnet: ' + JSON.stringify(status.err))
  if (!status || !['confirmed', 'finalized'].includes(status.confirmationStatus)) {
    const height = await connection.getBlockHeight('confirmed')
    assert.ok(height <= operation.lastValidBlockHeight, name + ': intento vencido. Revisar su firma antes de crear otro intento.')
    if (!status) {
      await connection.sendRawTransaction(Buffer.from(operation.rawTransaction, 'base64'), { skipPreflight: false, maxRetries: 3 })
    }
    const { value } = await connection.confirmTransaction({
      signature: operation.signature,
      blockhash: operation.blockhash,
      lastValidBlockHeight: operation.lastValidBlockHeight,
    }, 'confirmed')
    assert.equal(value.err, null)
  }
  const receipt = await connection.getTransaction(operation.signature, { commitment: 'confirmed', maxSupportedTransactionVersion: 0 })
  assert.ok(receipt && receipt.meta?.err === null, 'Falta el recibo confirmado de ' + name)
  operation.slot = receipt.slot
  operation.confirmed = true
  await save()
  console.log(name + ': ' + operation.explorer)
}

await execute('initialize', await program.methods.initializeGoal(evidence.goalId, new BN(10_000_000)).accountsStrict(accounts).instruction())
await execute('deposit', await program.methods.deposit(new BN(3_000_000)).accountsStrict({ ...accounts, ownerToken }).instruction())
await execute('withdraw', await program.methods.withdraw(new BN(1_000_000)).accountsStrict({ ...accounts, ownerToken }).instruction())
const finalBalance = (await getAccount(connection, vault)).amount
assert.equal(finalBalance, 2_000_000n)
evidence.finalVaultAmount = finalBalance.toString()
evidence.completedAt = new Date().toISOString()
evidence.binarySha256 = createHash('sha256').update(await readFile(new URL('../../target/deploy/parcela.so', import.meta.url))).digest('hex')
await save()
console.log('Bóveda: 2 tokens SPL de prueba. Evidencia guardada en doc/evidencia-devnet.json.')
