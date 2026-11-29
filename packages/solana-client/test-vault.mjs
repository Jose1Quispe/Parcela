import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import test from 'node:test'
import anchor from '@anchor-lang/core'
import { Connection, Keypair, LAMPORTS_PER_SOL, PublicKey, SystemProgram } from '@solana/web3.js'
import {
  ASSOCIATED_TOKEN_PROGRAM_ID, TOKEN_PROGRAM_ID, createMint, getAccount,
  getAssociatedTokenAddressSync, getOrCreateAssociatedTokenAccount, mintTo,
} from '@solana/spl-token'

const { AnchorProvider, BN, Program, Wallet } = anchor
const rpc = new URL(process.env.PARCELA_TEST_RPC ?? 'http://127.0.0.1:8898')
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(rpc.hostname), 'Usa un validador local para estas pruebas.')
const connection = new Connection(rpc.href, 'confirmed')
const idl = JSON.parse(await readFile(new URL('../../target/idl/parcela.json', import.meta.url), 'utf8'))
const common = {
  tokenProgram: TOKEN_PROGRAM_ID,
  systemProgram: SystemProgram.programId,
  associatedTokenProgram: ASSOCIATED_TOKEN_PROGRAM_ID,
}

async function fund(wallet) {
  const block = await connection.getLatestBlockhash('confirmed')
  const signature = await connection.requestAirdrop(wallet.publicKey, 2 * LAMPORTS_PER_SOL)
  const { value } = await connection.confirmTransaction({ signature, ...block }, 'confirmed')
  assert.equal(value.err, null)
}

const programFor = (wallet) => new Program(idl, new AnchorProvider(connection, new Wallet(wallet), {
  commitment: 'confirmed',
  preflightCommitment: 'confirmed',
}))

test('only the goal owner can withdraw and balances remain correct after failed requests', async () => {
  const owner = Keypair.generate()
  const other = Keypair.generate()
  await fund(owner)
  await fund(other)
  const program = programFor(owner)
  const mint = await createMint(connection, owner, owner.publicKey, null, 6)
  const { address: ownerToken } = await getOrCreateAssociatedTokenAccount(connection, owner, mint, owner.publicKey)
  await mintTo(connection, owner, mint, ownerToken, owner, 10_000_000n)

  const goalId = Array.from(Keypair.generate().publicKey.toBytes().slice(0, 16))
  const [goal] = PublicKey.findProgramAddressSync([Buffer.from('goal'), owner.publicKey.toBuffer(), Buffer.from(goalId)], program.programId)
  const vault = getAssociatedTokenAddressSync(mint, goal, true)
  const initialization = { owner: owner.publicKey, mint, goal, vault, ...common }
  const movement = { ...initialization, ownerToken }

  await program.methods.initializeGoal(goalId, new BN(10_000_000)).accountsStrict(initialization).rpc()
  assert.equal((await program.account.goal.fetch(goal)).target.toString(), '10000000')
  await program.methods.deposit(new BN(3_000_000)).accountsStrict(movement).rpc()
  assert.equal((await getAccount(connection, vault)).amount, 3_000_000n)

  const otherToken = getAssociatedTokenAddressSync(mint, other.publicKey)
  const outsider = programFor(other)
  await assert.rejects(
    outsider.methods.withdraw(new BN(1_000_000)).accountsStrict({ ...movement, owner: other.publicKey, ownerToken: otherToken }).rpc(),
    /ConstraintSeeds|ConstraintHasOne|2006|2001/,
  )
  await assert.rejects(
    program.methods.withdraw(new BN(4_000_000)).accountsStrict(movement).rpc(),
    /InsufficientFunds|insufficient funds/,
  )
  await assert.rejects(
    program.methods.deposit(new BN(0)).accountsStrict(movement).rpc(),
    /ZeroAmount|greater than zero/,
  )
  assert.equal((await getAccount(connection, vault)).amount, 3_000_000n)

  await program.methods.withdraw(new BN(1_000_000)).accountsStrict(movement).rpc()
  assert.equal((await getAccount(connection, vault)).amount, 2_000_000n)
  assert.equal((await getAccount(connection, ownerToken)).amount, 8_000_000n)
})
