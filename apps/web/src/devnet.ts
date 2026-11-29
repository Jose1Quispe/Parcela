import { Buffer } from 'buffer'
import bs58 from 'bs58'
import {
  Connection, PublicKey, SystemProgram, Transaction, TransactionInstruction, type AccountInfo,
} from '@solana/web3.js'
import idl from './parcela-idl.json'
import { plotCount, type Movement } from './goal'

const connection = new Connection(import.meta.env.VITE_PARCELA_RPC_URL || 'https://api.devnet.solana.com', 'confirmed')
const devnetGenesis = 'EtWTRABZaYq6iMfeYKouRu166VU2xqa1wcaWoxPkrZBG'
const program = new PublicKey(idl.address)
const tokenProgram = new PublicKey('TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA')
const associatedToken = new PublicKey('ATokenGPvbdGVxr1b2hvZbsiqW5xWH25efTNsLJA8knL')
const usdc = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU'
export const newGoalMint = new PublicKey(import.meta.env.VITE_PARCELA_MINT || usdc)
const publicGoal = new PublicKey('UbGgLamG4NqCzDG4ffRqfYAdeTda1togCCK74mph8gB')
const goalTag = Buffer.from(idl.accounts[0].discriminator)

export type Phantom = {
  connect(options?: { onlyIfTrusted: boolean }): Promise<{ publicKey: PublicKey }>
  disconnect(): Promise<void>
  signTransaction(transaction: Transaction): Promise<Transaction>
  on(event: 'accountChanged' | 'disconnect', listener: (account?: PublicKey | null) => void): void
  off(event: 'accountChanged' | 'disconnect', listener: (account?: PublicKey | null) => void): void
}

export const phantom = () => (window as Window & { phantom?: { solana?: Phantom } }).phantom?.solana

export type ChainGoal = {
  address: PublicKey
  mint: PublicKey
  vault: PublicKey
  target: number
  balance: number
}

export const explorer = (kind: 'address' | 'tx', value: string) =>
  'https://explorer.solana.com/' + kind + '/' + value + '?cluster=devnet'
export const tokenLabel = (mint: PublicKey) => mint.toBase58() === usdc ? 'USDC de prueba' : 'Tokens SPL de prueba'

function slotId(index: number) {
  const id = Buffer.alloc(16)
  id.write('parcela:lot:')
  id.writeUInt8(index, 15)
  return id
}

function goalAddress(owner: PublicKey, index: number) {
  return PublicKey.findProgramAddressSync([Buffer.from('goal'), owner.toBuffer(), slotId(index)], program)[0]
}

const tokenAddress = (owner: PublicKey, mint: PublicKey) =>
  PublicKey.findProgramAddressSync([owner.toBuffer(), tokenProgram.toBuffer(), mint.toBuffer()], associatedToken)[0]

function readGoal(address: PublicKey, account: AccountInfo<Buffer> | null) {
  if (!account) return null
  const { data } = account
  if (!account.owner.equals(program) || data.length !== 97 || !goalTag.equals(data.subarray(0, 8))) {
    throw new Error('La cuenta de la meta no corresponde a Parcela.')
  }
  const mint = new PublicKey(data.subarray(40, 72))
  return { address, mint, vault: tokenAddress(address, mint), target: Number(data.readBigUInt64LE(88)) / 10_000 }
}

export async function readPlots(owner: PublicKey | null) {
  const addresses = owner ? Array.from({ length: plotCount }, (_, index) => goalAddress(owner, index)) : [publicGoal]
  const accounts = await connection.getMultipleAccountsInfo(addresses)
  const goals = accounts.map((account, i) => readGoal(addresses[i], account))
  const vaults = goals.flatMap((item) => item ? [item.vault] : [])
  const balances = vaults.length ? await connection.getMultipleAccountsInfo(vaults) : []
  let i = 0
  return goals.map((item): ChainGoal | null => {
    if (!item) return null
    const vault = balances[i++]
    if (!vault || !vault.owner.equals(tokenProgram) || vault.data.length < 72 ||
        !new PublicKey(vault.data.subarray(0, 32)).equals(item.mint) ||
        !new PublicKey(vault.data.subarray(32, 64)).equals(item.address)) {
      throw new Error('La bóveda de la meta todavía no está disponible.')
    }
    return { ...item, balance: Number(vault.data.readBigUInt64LE(64)) / 10_000 }
  })
}

const movementsBySignature = new Map<string, Movement | null>()

export async function readMovements(goal: ChainGoal): Promise<Movement[]> {
  const signatures = (await connection.getSignaturesForAddress(goal.vault, { limit: 8 })).filter((entry) => !entry.err)
  if (!signatures.length) return []
  const vault = goal.vault.toBase58()
  const key = (signature: string) => vault + ':' + signature
  const unseen = signatures.filter((entry) => !movementsBySignature.has(key(entry.signature)))
  const transactions = unseen.length ? await connection.getParsedTransactions(unseen.map((entry) => entry.signature),
    { commitment: 'confirmed', maxSupportedTransactionVersion: 0 }) : []
  transactions.forEach((transaction, index) => {
    if (!transaction?.meta || transaction.meta.err) return
    const account = transaction.transaction.message.accountKeys.findIndex(({ pubkey }) => pubkey.toBase58() === vault)
    if (account < 0) return
    const entry = unseen[index]
    const rawBalance = (values: typeof transaction.meta.preTokenBalances) =>
      BigInt(values?.find((entry) => entry.accountIndex === account)?.uiTokenAmount.amount || '0')
    const change = rawBalance(transaction.meta.postTokenBalances) - rawBalance(transaction.meta.preTokenBalances)
    if (!change) {
      movementsBySignature.set(key(entry.signature), null)
      return
    }
    const type: Movement['type'] = change > 0n ? 'deposit' : 'withdraw'
    const time = transaction.blockTime ?? entry.blockTime
    movementsBySignature.set(key(entry.signature), { type, cents: Math.abs(Number(change)) / 10_000,
      at: time == null ? null : time * 1000, signature: entry.signature })
  })
  return signatures.flatMap(({ signature }) => movementsBySignature.get(key(signature)) ?? []).reverse()
}

type Action = 'initialize_goal' | 'deposit' | 'withdraw'

export function instruction(action: Action, owner: PublicKey, index: number, cents: number, current?: ChainGoal) {
  const method = idl.instructions.find((entry) => entry.name === action)!
  const mint = current?.mint ?? newGoalMint
  const goal = current?.address ?? goalAddress(owner, index)
  const addresses: Record<string, PublicKey> = {
    owner, mint, goal, vault: tokenAddress(goal, mint), owner_token: tokenAddress(owner, mint),
    token_program: tokenProgram, associated_token_program: associatedToken, system_program: SystemProgram.programId,
  }
  const amount = Buffer.alloc(8)
  amount.writeBigUInt64LE(BigInt(cents) * 10_000n, 0)
  return new TransactionInstruction({
    programId: program,
    data: Buffer.concat([Buffer.from(method.discriminator), ...(action === 'initialize_goal' ? [slotId(index)] : []), amount]),
    keys: method.accounts.map((key) => ({
      pubkey: addresses[key.name], isSigner: 'signer' in key && !!key.signer, isWritable: 'writable' in key && !!key.writable,
    })),
  })
}

type Pending = { signature: string; lastValidBlockHeight: number }
const inFlight = new Map<string, Pending>()
const pendingKey = (owner: PublicKey) => 'parcela.devnet.pending.' + owner.toBase58()

function getPending(owner: PublicKey): Pending | undefined {
  const key = pendingKey(owner)
  try {
    const saved = localStorage.getItem(key)
    if (saved) return JSON.parse(saved)
  } catch { /* Continue with the in-memory record. */ }
  return inFlight.get(key)
}

function setPending(owner: PublicKey, value?: Pending) {
  const key = pendingKey(owner)
  if (value) inFlight.set(key, value)
  else inFlight.delete(key)
  try {
    if (value) localStorage.setItem(key, JSON.stringify(value))
    else localStorage.removeItem(key)
  } catch { /* The current session can still recover a signed transaction. */ }
}

async function resolvePending(owner: PublicKey, pending: Pending) {
  try {
    for (let attempt = 0; attempt < 18; attempt++) {
      const { value: [status] } = await connection.getSignatureStatuses([pending.signature], { searchTransactionHistory: true })
      if (status?.err) {
        setPending(owner)
        throw new Error('Solana rechazó la transacción. Revisa el saldo de la wallet y de la bóveda.')
      }
      if (status?.confirmationStatus === 'confirmed' || status?.confirmationStatus === 'finalized') {
        setPending(owner)
        return pending.signature
      }
      if (!status && await connection.getBlockHeight('finalized') > pending.lastValidBlockHeight) {
        setPending(owner)
        throw new Error('La transacción expiró. Puedes volver a solicitar la operación.')
      }
      await new Promise((done) => setTimeout(done, 1250))
    }
  } catch (error) {
    if (!getPending(owner)) throw error
  }
  throw new Error('Falta confirmar la firma en Devnet. Pulsa Actualizar antes de volver a enviar.')
}

export async function checkPending(owner: PublicKey) {
  const pending = getPending(owner)
  return pending ? resolvePending(owner, pending) : undefined
}

export async function send(owner: PublicKey, wallet: Phantom, ix: TransactionInstruction) {
  if ((await connection.getGenesisHash()) !== devnetGenesis) throw new Error('El RPC debe apuntar a Solana Devnet.')
  if (getPending(owner)) {
    await checkPending(owner)
    throw new Error('Se confirmó el movimiento anterior. Actualiza tu saldo antes de enviar otro.')
  }
  const block = await connection.getLatestBlockhash()
  const transaction = new Transaction({ feePayer: owner, ...block }).add(ix)
  const signed = await wallet.signTransaction(transaction)
  if (!signed.signature) throw new Error('Phantom no devolvió una firma.')
  const pending = { signature: bs58.encode(signed.signature), lastValidBlockHeight: block.lastValidBlockHeight }
  setPending(owner, pending)
  try {
    await connection.sendRawTransaction(signed.serialize(), { maxRetries: 3, preflightCommitment: 'confirmed' })
  } catch (error) {
    if (error instanceof Error && error.name === 'SendTransactionError') {
      setPending(owner)
      throw error
    }
    // A transport timeout can happen after submission. Resolve the signed hash before a retry.
  }
  return resolvePending(owner, pending)
}
