// Konten halaman /knowledge
export default {
 "title": "Knowledge Base",
 "intro": "Plain-language reference for Bitcoin terms and the data shown on this website. No technical background needed.",
 "search": "Search terms",
 "empty": "No matching term was found.",
 "toc": "Categories",
 "open": "Expand all",
 "close": "Collapse all",
 "cats": [
  [
   "Fundamentals",
   [
    [
     "Bitcoin",
     "Bitcoin is a digital currency that runs on an open network of computers instead of a bank or a central operator. Anyone can take part, and the rules are enforced by software that everyone can check.\nThere will only ever be a little under 21 million bitcoin (not exactly 21 million, because of rounding in the block subsidy). New coins are created on a fixed schedule that slows down over time (see Halving), so Bitcoin cannot be printed at will."
    ],
    [
     "Blockchain",
     "The blockchain is the shared public ledger of every Bitcoin transaction ever made. Transactions are grouped into blocks, and each block is linked to the one before it, forming a chain.\nBecause every block depends on the previous one, changing an old record would mean redoing all the work after it. That is why the history is practically impossible to rewrite."
    ],
    [
     "Decentralization",
     "Decentralization means that no single company, government or person controls Bitcoin. Thousands of independent computers (nodes) keep copies of the ledger and check the same rules.\nIf one participant goes offline or misbehaves, the network keeps working."
    ],
    [
     "Full node",
     "A full node is a computer that downloads the whole blockchain and checks every block and transaction against Bitcoin's rules by itself. Nodes also pass transactions and blocks on to other nodes.\nRunning your own node lets you verify payments without trusting anyone else. This website reads its data from public data providers, so you do not need to run a node to use it."
    ],
    [
     "Bitcoin supply",
     "Maximum supply is the most bitcoin that can ever exist (a little under 21 million). Circulating supply is the amount that has been mined so far.\nCirculating supply also counts coins that are lost or inactive, for example when an owner lost the keys, so the coins that are actually available to trade are fewer."
    ],
    [
     "Satoshi",
     "A satoshi (sat) is the smallest unit of bitcoin. One bitcoin equals 100,000,000 satoshis.\nThink of a bitcoin as a large banknote and satoshis as its smallest change: one hundred million tiny pieces. Fees on this website are shown in satoshis because the numbers are easier to read."
    ],
    [
     "Address",
     "A Bitcoin address is a string of letters and numbers that you give to someone so they can send you bitcoin. It is created from your wallet's keys and is safe to share, because it does not reveal your private key.\nIt is not a bank account: nobody registers it, and one wallet can create many addresses. Wallets usually use a new address for each payment to improve privacy, so one address does not necessarily mean one person or one wallet."
    ],
    [
     "Public key",
     "A public key is derived from a private key with mathematics that only works in one direction. Addresses are created from public keys (or scripts), and the public key lets anyone check that a signature is genuine.\nIt is safe to share: nobody can work out the private key from it."
    ],
    [
     "Private key",
     "A private key is a secret number that proves you own bitcoin and authorizes spending it. Whoever has the key controls the coins, and there is no bank to call if it is stolen.\nNever share it, never type it into a website, and never send it to anyone. This website will never ask for it."
    ],
    [
     "Seed phrase",
     "A seed phrase (also called a recovery phrase) is a list of usually 12 or 24 words that can regenerate all the private keys of a wallet. It is your backup: if you lose your phone or device, you can restore your wallet on a new one using these words.\nAnyone who has the words can take your funds. Write them on paper or metal, keep them offline, and never share or photograph them. No genuine support person and no website will ever need them."
    ],
    [
     "Wallet",
     "A wallet is an app or a device that manages your keys, shows your balance, and creates and signs your transactions. Your bitcoin is not stored inside the wallet: it is recorded on the blockchain, and the wallet holds the keys that let you move it.\nIn a self-custody wallet (including hardware wallets) you hold the keys yourself. In a custodial wallet, such as an account on an exchange, a company holds the keys for you. 'Not your keys, not your coins' is a common saying about this difference."
    ],
    [
     "UTXO",
     "An unspent transaction output (UTXO) is a specific amount of bitcoin that has been received and not yet spent. A wallet's balance is the sum of all the UTXOs it controls, and the balance of an address is the sum of the UTXOs locked to it.\nThink of UTXOs as banknotes in a physical wallet: if you owe 7 and only hold a note of 10, you hand over the whole note and get 3 back as change. Bitcoin works the same way (see Change address)."
    ]
   ]
  ],
  [
   "Transactions and Fees",
   [
    [
     "Transaction and TXID",
     "A transaction moves bitcoin from one or more senders to one or more receivers. It is signed with the sender's private keys, broadcast to the network, and later recorded in a block.\nEvery transaction has a unique identifier called a TXID (a 64-character code). Think of it as a receipt number: paste it into the Explorer to see its status and details."
    ],
    [
     "Inputs and outputs",
     "Inputs are the coins a transaction spends (each one points to an earlier output). Outputs are where the coins go: the receiver and, usually, a second output that returns the change to the sender.\nThe fee is the difference between the total inputs and the total outputs. That difference goes to the miner."
    ],
    [
     "Change address",
     "When you spend a UTXO that is larger than the amount you want to send, the leftover has to go somewhere. Your wallet automatically sends it back to you, to a new address of your own called a change address.\nIn the Explorer, a transaction often shows two outputs: one to the receiver and one back to the sender as change. This is normal and not a loss of funds."
    ],
    [
     "Unconfirmed transaction",
     "An unconfirmed transaction has been broadcast but is not yet in a block, so it is waiting in the mempool. It is also called a pending transaction, or a zero-confirmation (0-conf) transaction.\nUntil it is confirmed it can still be dropped or replaced, so for large amounts it is safer to wait for confirmations."
    ],
    [
     "Mempool",
     "The mempool (memory pool) is the waiting room for transactions that have been broadcast but are not yet in a block. Each node keeps its own copy, so the mempool can differ slightly from node to node.\nMiners generally pick the transactions that pay the highest fee rate first. When many people transact at once, the mempool grows and waiting becomes longer and more expensive."
    ],
    [
     "Mempool size",
     "Mempool size is how much data is waiting for confirmation, usually shown in virtual megabytes (MvB), together with the number of unconfirmed transactions. A bigger mempool means more competition for block space, which generally pushes fees up.\nA block holds about 1 MvB, so a mempool of 10 MvB equals roughly ten blocks of waiting transactions."
    ],
    [
     "Confirmation",
     "A transaction receives its first confirmation when it is included in a block. Every new block added on top gives it one more confirmation.\nThe more confirmations, the harder it is to reverse. Many services accept a payment after 1 to 6 confirmations depending on the amount; six (about an hour) is the traditional standard for large amounts."
    ],
    [
     "Transaction fee",
     "The transaction fee is the amount you pay miners for including your transaction in a block. It is paid in bitcoin (often shown in satoshis) and is not a percentage of the amount sent.\nSending a small or a large amount costs the same if the transactions are the same size. The fee depends on how much block space the transaction uses and how busy the network is: fee = fee rate x virtual size."
    ],
    [
     "Fee rate",
     "The fee rate is the price you pay per unit of block space, measured in satoshis per virtual byte (sat/vB). Miners sort transactions by fee rate, so a higher rate is usually confirmed sooner.\nExample: a transaction of 140 vB at 10 sat/vB pays 1,400 satoshis."
    ],
    [
     "Virtual size and weight",
     "Weight measures how much block space a transaction uses, counting its basic data and its witness (signature) data differently. Virtual size (vsize) is derived from weight: vsize = weight / 4, measured in virtual bytes (vB). Fees are calculated on vsize.\nA block can hold at most 4,000,000 weight units, which is about 1,000,000 vB. The size of a transaction depends on how many inputs and outputs it has, not on how much bitcoin it moves."
    ],
    [
     "High, Medium, Low and No Priority",
     "These are this website's estimated fee levels for different confirmation speeds: High aims for the next block, Medium for roughly 30 minutes, Low for roughly an hour, and No Priority for when you can wait much longer. They are not categories defined by Bitcoin.\nThe numbers are based on recent network conditions and are only estimates. Nobody can guarantee a confirmation time, because a sudden rush of transactions can change the situation within minutes."
    ],
    [
     "Replace-By-Fee",
     "Replace-By-Fee (RBF) lets you replace an unconfirmed transaction with a new version that spends at least one of the same coins and pays a higher fee. Only one of the two can ever be confirmed. It is mainly used to speed up a transaction that is stuck because its fee was too low.\nA replacement must follow node policy rules, for example paying more than the original. Transactions that signal they can be replaced are called opt-in RBF; some nodes also accept a replacement without that signal, which is called full-RBF. Because this depends on each node's policy, a replacement is not guaranteed to be accepted everywhere."
    ],
    [
     "CPFP",
     "Child Pays For Parent (CPFP) is another way to unstick a transaction. If a transaction is waiting because its fee is too low, its receiver (or the sender, using the change output) can create a new 'child' transaction that spends its output and pays a high fee. Miners then consider the parent and child together, so including both becomes worthwhile.\nUnlike RBF, CPFP does not replace anything: the original transaction stays as it is."
    ],
    [
     "Double spending",
     "Double spending means trying to spend the same coins twice in two different transactions. Bitcoin prevents this: the network accepts only one of them, the one that gets confirmed first, and rejects the conflicting one.\nThis is why unconfirmed transactions carry some risk (the sender could try to replace them) and why waiting for confirmations protects the receiver."
    ],
    [
     "Dust",
     "Dust is an output with such a tiny value that spending it would cost more in fees than it is worth. Nodes usually refuse to relay transactions that create dust outputs.\nBefore sending a very small amount, check the fee: if the fee is higher than the amount, it makes little sense."
    ],
    [
     "SegWit",
     "SegWit (Segregated Witness) is an upgrade from 2017 that stores signature data separately from the rest of the transaction and counts it at a discount in weight. Transactions that use it (addresses starting with bc1q) are smaller, so they usually pay lower fees than older address types such as those starting with 1."
    ],
    [
     "Taproot",
     "Taproot is an upgrade activated in 2021 (addresses starting with bc1p). It improves privacy and efficiency, especially for complex spending conditions: complicated transactions, such as multisignature ones, can look like ordinary payments on the blockchain."
    ],
    [
     "Multisignature",
     "A multisignature (multisig) wallet needs more than one key to approve a payment, for example 2 of 3. It protects against the loss or theft of a single key. The Explorer labels such outputs, for example 'Multisig 2 of 3'."
    ]
   ]
  ],
  [
   "Blocks and Mining",
   [
    [
     "Block and block height",
     "A block is a batch of confirmed transactions, added to the blockchain roughly every ten minutes. Block height is its position in the chain: the very first block (the genesis block) has height 0 and every new block adds one.\nHeight is a handy way to refer to a block, and also to measure time: halvings and difficulty adjustments happen at specific heights."
    ],
    [
     "Block hash",
     "A block hash is the unique digital fingerprint of a block. Changing even one tiny detail of the block gives a completely different hash. Each block contains the hash of the previous block, which is how blocks are linked into a chain.\nBlock hashes start with many zeros, which is the proof that miners did the required work."
    ],
    [
     "Block timestamp",
     "The block timestamp is the time the miner recorded in the block header. It is approximate rather than exact: the rules allow some tolerance, so timestamps can be slightly off and are not always in strict order. It is accurate enough to tell roughly when a block was found."
    ],
    [
     "Block size and block weight",
     "Block weight is the limit that counts: 4,000,000 weight units per block. Block size is the plain amount of data in bytes. Because of SegWit, a block can hold more than 1 MB of raw data, although typical blocks are around 1 to 2 MB.\nThe Mining page shows both."
    ],
    [
     "Coinbase transaction",
     "The coinbase transaction is the first transaction in every block. It has no normal inputs: it creates the block subsidy according to the rules and pays it, together with all the fees, to the miner. It has nothing to do with the exchange called Coinbase."
    ],
    [
     "Mining and mining pools",
     "Mining is the process in which computers (miners) compete to add the next block. They repeatedly try numbers until the block hash meets a very hard target. This takes real electricity and hardware, which is what secures the network, and the winner earns the block reward.\nBecause a single miner rarely wins, most miners join a mining pool: a group that combines computing power and splits the reward in proportion to each member's contribution. The pool ranking on this website shows which pools found the most blocks."
    ],
    [
     "Hashrate",
     "Hashrate is the total computing power that secures the network, measured in hashes per second (EH/s means exahashes: a billion billion per second). A higher hashrate means stronger security, because attacking the network would need more equipment and energy.\nIt cannot be measured directly; it is estimated from the blocks found."
    ],
    [
     "Difficulty and difficulty adjustment",
     "Mining difficulty sets how hard it is to find a valid block. Every 2,016 blocks (about two weeks) the network adjusts it: if blocks arrived faster than ten minutes on average, the difficulty goes up; if slower, it goes down.\nThis keeps blocks arriving about every ten minutes no matter how many miners join or leave."
    ],
    [
     "Block reward",
     "The block reward is what a miner earns for a block: the subsidy (newly created bitcoin) plus all the transaction fees in the block. The current block subsidy is 3.125 BTC, following the 2024 halving, and it will be reduced again at the next halving.\nAs the subsidy shrinks over the years, fees are expected to become a bigger part of miner income."
    ],
    [
     "Halving",
     "The halving cuts the block subsidy in half every 210,000 blocks (about every four years). It is what makes new bitcoin rarer over time and keeps the total supply capped.\nThe Mining page shows how many blocks remain until the next halving and an estimated date."
    ],
    [
     "Pool luck",
     "Pool luck compares the blocks a mining pool actually found with the number expected from its share of the network hashrate over a period. A value of 100% matches the expectation; above 100% means more blocks than expected, below means fewer.\nFinding blocks is random, like flipping a coin: even a perfectly working pool can be lucky or unlucky for days. Luck reflects statistical variation, not necessarily the quality of the pool, and over long periods it tends toward 100%."
    ],
    [
     "Block health",
     "Block health is a metric shown on this website; it is not a Bitcoin protocol term. It compares the transactions in a mined block with the transactions that were expected from the mempool before the block was found. A high value means the block closely matches the expectation.\nA lower value does not mean something is wrong. A miner may choose transactions differently, include transactions that were never publicly visible, or the mempool may simply have changed in the meantime."
    ],
    [
     "Nonce and Merkle root",
     "The nonce is a number miners change over and over while searching for a hash that meets the target; finding it is the 'work' in mining. The Merkle root is a single fingerprint that summarizes every transaction in the block: if any transaction changes, the Merkle root changes."
    ],
    [
     "Chain reorganization and stale block",
     "Sometimes two miners find a valid block at almost the same time. The network briefly has two competing versions, and when the next block is built on one of them, the other is dropped. This switch is called a chain reorganization (reorg), and the dropped block is a stale block. Its transactions go back to the mempool unless they are already in the winning block.\nDeep reorganizations are extremely rare, which is why more confirmations mean more safety."
    ],
    [
     "Transaction throughput",
     "Throughput is how many transactions the network can process in a given time. On the blockchain itself it is limited by block space: roughly one block every ten minutes, each holding a limited amount of data. This is deliberate, to keep running a node affordable.\nFast, high-volume payments are handled by second-layer systems such as the Lightning Network."
    ]
   ]
  ],
  [
   "Lightning Network",
   [
    [
     "Lightning Network",
     "The Lightning Network is a second layer built on top of Bitcoin for fast and inexpensive payments. Instead of recording every payment on the blockchain, two parties open a channel and make many payments between them off-chain; only the opening and closing are recorded on the blockchain.\nIt suits small, everyday payments, which typically complete within seconds."
    ],
    [
     "Node and channel",
     "A node is a computer that takes part in the Lightning Network. A channel is a payment path between two nodes, backed by bitcoin that both sides have locked up.\nThe network is the web of all these channels, and payments can travel across several of them."
    ],
    [
     "Channel opening and closing",
     "Opening a channel is an on-chain transaction that locks some bitcoin in a shared account between two nodes. Payments then move the balance back and forth without touching the blockchain. Closing the channel is another on-chain transaction that settles the final balances on the blockchain (on-chain settlement).\nBecause opening and closing are regular Bitcoin transactions, they pay regular Bitcoin fees."
    ],
    [
     "Capacity",
     "The capacity of a channel is the total amount of bitcoin locked in it. The network capacity shown on this website is the total of public channels only. Private channels are not visible, so the real total is higher.\nCapacity is not the same as what you can send in one payment: see Channel liquidity."
    ],
    [
     "Channel liquidity",
     "Liquidity is how much of a channel's capacity can be used in each direction. Outbound liquidity is what you can send; inbound liquidity is what you can receive. If a channel holds 1,000,000 sats and all of it is on your side, you can send but not receive.\nWhen a payment is made, that amount moves from one side of the channel to the other. A large capacity therefore does not guarantee that every payment will succeed."
    ],
    [
     "Routing",
     "If you have no direct channel to the receiver, a payment can hop through other nodes whose channels connect you. This is called routing. Each routing node may charge a small fee, and the wallet finds the path automatically. The payment fails if no path has enough liquidity."
    ],
    [
     "Payment invoice",
     "A Lightning invoice is a payment request created by the receiver, usually shown as a long text starting with 'ln' or as a QR code. It contains the amount, a description, an expiry time and the information needed to pay.\nAn invoice is normally meant for a single payment and expires after a short time, so do not reuse an old one."
    ],
    [
     "Base fee and proportional fee",
     "A routing node may charge a fixed amount for every payment it forwards (the base fee), plus an amount that depends on the payment size (the proportional fee, in parts per million, ppm).\nExample: a base fee of 1 sat plus 100 ppm charges 1 + 10 = 11 sats to forward 100,000 sats."
    ],
    [
     "Clearnet and Tor",
     "Clearnet is the regular internet, where a node connects through its public IP address, which can reveal roughly where it is. Tor routes traffic through several relays to help conceal a node's IP address and location.\nTor improves privacy, but it is not a guarantee of absolute anonymity."
    ]
   ]
  ],
  [
   "Using This Website",
   [
    [
     "Explorer",
     "Use the Explorer to search for an address, a TXID, a block hash or a block height. You can see balances, inputs and outputs, fees and confirmations.\nSearches are only forwarded to public data providers to show the result. This website does not store the addresses or transaction hashes you search for."
    ],
    [
     "Address balance",
     "The balance of an address is the sum of the unspent outputs (UTXOs) locked to it. 'Total received' and 'Total sent' show everything that ever came in and went out; the balance is the difference.\nOne person can own many addresses, so the balance of one address is not the total wealth of anyone."
    ],
    [
     "Transaction status and confirmations",
     "Status shows whether a transaction is Unconfirmed (still waiting in the mempool) or Confirmed (included in a block). The number of confirmations is how many blocks have been added since, counting the block that contains the transaction."
    ],
    [
     "Fee estimation",
     "Fee estimates come from public data providers that study the current mempool and recent blocks to guess the fee rate needed to be confirmed within a certain time. They are shown as High, Medium, Low and No Priority.\nThey change constantly and cannot guarantee a confirmation time."
    ],
    [
     "Converter",
     "The Converter calculates values between bitcoin, its smaller units (such as satoshis) and local currencies, and includes a calculator for the cost of sending bitcoin. Exchange rates are estimates based on the latest snapshot and may differ slightly from what an exchange offers."
    ],
    [
     "Wallet tag",
     "A wallet tag is a personal label you can attach to an address in the Explorer, for example 'My savings'. Tags are stored only in your browser and are never sent to a server, so they disappear if you clear your browser data or use another device."
    ],
    [
     "Update time and real-time",
     "The time at the top of the page shows when price and fee data were last updated; 'Stale data' means it has not been updated for a while. Real-time means that new blocks and transactions appear automatically, without reloading the page."
    ]
   ]
  ]
 ]
};
