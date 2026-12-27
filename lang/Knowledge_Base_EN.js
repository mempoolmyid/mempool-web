// Konten halaman /knowledge
export default {
 "title": "Knowledge Base",
 "intro": "Plain-language reference for Bitcoin terms and the data shown on this website. No technical background is needed.",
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
     "Bitcoin is a digital currency that runs on an open network of computers, without a bank or a central operator. Anyone may take part, and the rules are enforced by software that everyone can check.\nThe total supply will always stay a little under 21 million bitcoin. It is not exactly 21 million because of rounding in the block subsidy. New coins are created on a fixed schedule that slows down over time, as explained under Halving, so Bitcoin cannot be printed at will."
    ],
    [
     "Blockchain",
     "The blockchain is the shared public record of every Bitcoin transaction ever made. Transactions are grouped into blocks, and each block is linked to the one before it, which forms a chain.\nBecause every block depends on the previous one, changing an old record would mean redoing all the work that came after it. That is why the history is practically impossible to rewrite."
    ],
    [
     "Decentralization",
     "Decentralization means that no single company, government, or person controls Bitcoin. Thousands of independent computers, called nodes, keep copies of the ledger and check the same rules.\nIf one participant goes offline or behaves dishonestly, the network keeps working."
    ],
    [
     "Full node",
     "A full node is a computer that downloads the entire blockchain and checks every block and transaction against the rules of Bitcoin on its own. Nodes also pass transactions and blocks on to other nodes.\nRunning your own node lets you verify payments without having to trust anyone else. This website reads its data from public data providers, so you do not need to run a node in order to use it."
    ],
    [
     "Bitcoin supply",
     "The maximum supply is the most bitcoin that can ever exist, which is a little under 21 million. The circulating supply is the amount that has been mined so far.\nThe circulating supply also counts coins that are lost or inactive, for example when an owner has lost their keys. The coins that are actually available to trade are therefore fewer."
    ],
    [
     "Satoshi",
     "A satoshi, often shortened to sat, is the smallest unit of bitcoin. One bitcoin equals 100,000,000 satoshis.\nYou can think of one bitcoin as a large banknote and satoshis as its smallest change, one hundred million tiny pieces. Fees on this website are shown in satoshis because the numbers are easier to read."
    ],
    [
     "Address",
     "A Bitcoin address is a string of letters and numbers that you give to someone so that they can send you bitcoin. It is created from the keys of your wallet and is safe to share, because it does not reveal your private key.\nIt is not a bank account. Nobody registers it, and a single wallet can create many addresses. Wallets usually use a new address for each payment to protect privacy, so one address does not necessarily mean one person or one wallet."
    ],
    [
     "Public key",
     "A public key is derived from a private key through mathematics that only works in one direction. Addresses are created from public keys, and the public key allows anyone to check that a signature is genuine.\nIt is safe to share, because nobody can work out the private key from it."
    ],
    [
     "Private key",
     "A private key is a secret number that proves you own bitcoin and allows you to spend it. Whoever holds the key controls the coins, and there is no bank to call if it is stolen.\nNever share it, never type it into a website, and never send it to anyone. This website will never ask for it."
    ],
    [
     "Seed phrase",
     "A seed phrase, also called a recovery phrase, is a list of usually 12 or 24 words that can regenerate all the private keys of a wallet. It is your backup. If you lose your phone or device, you can restore your wallet on a new one with these words.\nAnyone who has the words can take your funds. Write them down on paper or metal, keep them offline, and never share or photograph them. No genuine support staff and no website will ever need them."
    ],
    [
     "Wallet",
     "A wallet is an app or a device that manages your keys, shows your balance, and creates and signs your transactions. Your bitcoin is not stored inside the wallet. It is recorded on the blockchain, and the wallet holds the keys that let you move it.\nWith a self-custody wallet, including hardware wallets, you hold the keys yourself. With a custodial wallet, such as an account on an exchange, a company holds the keys for you. A common saying describes the difference, which is not your keys, not your coins."
    ],
    [
     "UTXO",
     "An unspent transaction output, or UTXO, is a specific amount of bitcoin that has been received and not yet spent. The balance of a wallet is the sum of all the UTXOs it controls, and the balance of an address is the sum of the UTXOs locked to that address.\nThink of UTXOs as banknotes in a physical wallet. If you owe 7 and only hold a note of 10, you hand over the whole note and receive 3 back as change. Bitcoin works in the same way, as explained under Change address."
    ]
   ]
  ],
  [
   "Transactions and Fees",
   [
    [
     "Transaction and TXID",
     "A transaction moves bitcoin from one or more senders to one or more receivers. It is signed with the private keys of the sender, broadcast to the network, and later recorded in a block.\nEvery transaction has a unique identifier called a TXID, which is a code of 64 characters. Think of it as a receipt number. You can paste it into the Explorer to see its status and details."
    ],
    [
     "Inputs and outputs",
     "Inputs are the coins that a transaction spends, and each one points to an earlier output. Outputs are where the coins go. This is the receiver and, usually, a second output that returns the change to the sender.\nThe fee is the difference between the total inputs and the total outputs. That difference goes to the miner."
    ],
    [
     "Change address",
     "When you spend a UTXO that is larger than the amount you want to send, the leftover has to go somewhere. Your wallet automatically sends it back to a new address of your own, which is called a change address.\nIn the Explorer, a transaction often shows two outputs, one to the receiver and one back to the sender as change. This is normal and it is not a loss of funds."
    ],
    [
     "Unconfirmed transaction",
     "An unconfirmed transaction has been broadcast but is not yet included in a block, so it waits in the mempool. It is also called a pending transaction or a zero-confirmation transaction.\nUntil it is confirmed, it can still be dropped or replaced. For large amounts it is therefore safer to wait for confirmations."
    ],
    [
     "Mempool",
     "The mempool, short for memory pool, is the waiting room for transactions that have been broadcast but are not yet in a block. Each node keeps its own copy, so the mempool can differ slightly from node to node.\nMiners generally pick the transactions with the highest fee rate first. When many people transact at the same time, the mempool grows, and waiting becomes longer and more expensive."
    ],
    [
     "Mempool size",
     "Mempool size is the amount of data waiting for confirmation, usually shown in million virtual bytes, or MvB, together with the number of unconfirmed transactions. A bigger mempool means more competition for block space, which generally pushes fees up.\nA block holds about 1 MvB, so a mempool of 10 MvB equals roughly ten blocks of waiting transactions."
    ],
    [
     "Confirmation",
     "A transaction receives its first confirmation when it is included in a block. Every new block added on top gives it one more confirmation.\nThe more confirmations a transaction has, the harder it is to reverse. Many services accept a payment after 1 to 6 confirmations, depending on the amount. Six confirmations, which take about an hour, is the traditional standard for large amounts."
    ],
    [
     "Transaction fee",
     "The transaction fee is the amount you pay to miners for including your transaction in a block. It is paid in bitcoin, often shown in satoshis, and it is not a percentage of the amount sent.\nSending a small or a large amount costs the same if the transactions are the same size. The fee depends on how much block space the transaction uses and on how busy the network is. It is calculated by multiplying the fee rate by the virtual size.\nMiners take the transactions that pay the highest fee rate first, because that earns them the most. If you want your transaction to be included in the next block, choose the highest fee rate shown on this website. Please keep in mind that this is not a guarantee. Other transactions that pay even more may arrive after yours, and they will be processed first. A high fee does not automatically put your transaction in the next block. It only improves your chances."
    ],
    [
     "Fee rate",
     "The fee rate is the price you pay for each unit of space that your transaction takes up in a block. It is measured in satoshis per virtual byte and written as sat/vB. Miners sort transactions by fee rate, so a higher rate is usually confirmed sooner.\nHere is what the units mean. A satoshi, shortened to sat, is the smallest piece of bitcoin, and one bitcoin equals 100,000,000 satoshis. A virtual byte, written vB, is the unit used to measure how big a transaction is. It is similar to an ordinary byte of data, but adjusted so that signature data is counted at a discount. One kvB equals 1,000 vB, and one million virtual bytes is written MvB. So sat/vB simply tells you how many satoshis you pay for every single vB of block space.\nThink of postage that is charged by weight. The parcel is your transaction, its size in vB is the weight, and sat/vB is the price per kilogram. A bigger transaction pays more in total, even at the same rate.\nFor example, a typical simple transaction is about 140 vB. At 10 sat/vB it pays 140 times 10, which is 1,400 satoshis. At 50 sat/vB the same transaction pays 7,000 satoshis. The amount of bitcoin you send does not change the fee.\nMvB is mostly used to describe the whole network. A block holds about 1 MvB, so when the mempool shows 10 MvB, roughly ten blocks worth of transactions are waiting. In other words, 1 MvB means one million virtual bytes of data."
    ],
    [
     "Virtual size and weight",
     "Weight measures how much block space a transaction uses, and it counts basic data and witness data, which holds the signatures, in different ways. Virtual size, or vsize, is derived from weight by dividing it by 4, and it is measured in virtual bytes, or vB. Fees are calculated on vsize.\nA block can hold at most 4,000,000 weight units, which is about 1,000,000 vB. The size of a transaction depends on the number of inputs and outputs it has, not on how much bitcoin it moves."
    ],
    [
     "High, Medium, Low and No Priority",
     "These are the estimated fee levels of this website for different confirmation speeds. High aims for the next block, Medium for roughly 30 minutes, Low for roughly an hour, and No Priority is for those who can wait much longer. They are not categories defined by Bitcoin.\nThe numbers are based on recent network conditions and are only estimates. Nobody can guarantee a confirmation time, because a sudden rush of transactions can change the situation within minutes."
    ],
    [
     "Replace-By-Fee",
     "Replace-By-Fee, or RBF, lets you replace an unconfirmed transaction with a new version that spends at least one of the same coins and pays a higher fee. Only one of the two can ever be confirmed. It is mainly used to speed up a transaction that is stuck because its fee was too low.\nA replacement must follow the policy rules of nodes, for example by paying more than the original. Transactions that signal that they can be replaced are called opt-in RBF. Some nodes also accept a replacement without that signal, which is called full-RBF. Because this depends on the policy of each node, a replacement is not guaranteed to be accepted everywhere."
    ],
    [
     "CPFP",
     "Child Pays For Parent, or CPFP, is another way to get a stuck transaction moving. If a transaction is waiting because its fee is too low, its receiver, or the sender through the change output, can create a new child transaction that spends one of its outputs and pays a high fee. Miners then consider the parent and the child together, so including both becomes worthwhile.\nUnlike RBF, CPFP does not replace anything. The original transaction stays as it is."
    ],
    [
     "Double spending",
     "Double spending means trying to spend the same coins twice in two different transactions. Bitcoin prevents this. The network accepts only one of them, the one that is confirmed first, and rejects the conflicting one.\nThis is why unconfirmed transactions carry some risk, since the sender could try to replace them, and why waiting for confirmations protects the receiver."
    ],
    [
     "Dust",
     "Dust is an output with such a tiny value that spending it would cost more in fees than it is worth. Nodes usually refuse to relay transactions that create dust outputs.\nBefore sending a very small amount, check the fee. If the fee is higher than the amount, it makes little sense to send it."
    ],
    [
     "OP_RETURN",
     "OP_RETURN is a Bitcoin Script opcode that marks an output as unspendable. Because the output can never be spent, nodes do not need to keep it in the UTXO set. It is used to attach a small piece of data to a transaction, such as a text note, a document hash that proves a document existed at a certain time, or metadata for token protocols such as Runes, Omni Layer, and Counterparty.\nThe data sits in the output script after the 6a byte. The output normally carries a value of 0, and any coins sent to it are lost. It pays fees like any other part of a transaction, based on its size.\nFor years, standard nodes only relayed OP_RETURN data of up to 80 bytes. Bitcoin Core 30 raised the default limit to 100,000 bytes and allows several OP_RETURN outputs in one transaction. This is a relay policy and not a consensus rule, and node operators can configure it themselves.\nAnyone can write anything into an OP_RETURN output and nobody verifies it, so never open links or follow instructions that you find there."
    ],
    [
     "SegWit",
     "SegWit, short for Segregated Witness, is an upgrade from 2017 that stores signature data separately from the rest of the transaction and counts it at a discount in weight. Transactions that use it, with addresses starting with bc1q, are smaller, so they usually pay lower fees than older address types such as those starting with 1."
    ],
    [
     "Taproot",
     "Taproot is an upgrade that was activated in 2021, and its addresses start with bc1p. It improves privacy and efficiency, especially for complex spending conditions. Complicated transactions, such as multisignature ones, can look like ordinary payments on the blockchain."
    ],
    [
     "Multisignature",
     "A multisignature wallet, or multisig, needs more than one key to approve a payment, for example 2 out of 3 keys. It protects against the loss or theft of a single key. The Explorer labels such outputs, for example as Multisig 2 of 3."
    ]
   ]
  ],
  [
   "Blocks and Mining",
   [
    [
     "Block and block height",
     "A block is a batch of confirmed transactions that is added to the blockchain roughly every ten minutes. Block height is its position in the chain. The very first block, called the genesis block, has height 0, and every new block adds one.\nHeight is a handy way to refer to a block, and also to measure time, because halvings and difficulty adjustments happen at specific heights."
    ],
    [
     "Block hash",
     "A block hash is the unique digital fingerprint of a block. Changing even one tiny detail of the block produces a completely different hash. Each block contains the hash of the previous block, which is how blocks are linked into a chain.\nBlock hashes start with many zeros, which is the proof that miners did the required work."
    ],
    [
     "Block timestamp",
     "The block timestamp is the time that the miner recorded in the block header. It is approximate rather than exact. The rules allow some tolerance, so timestamps can be slightly off and are not always in strict order. It is accurate enough to tell roughly when a block was found."
    ],
    [
     "Block size and block weight",
     "Block weight is the limit that counts, which is 4,000,000 weight units per block. Block size is the plain amount of data in bytes. Because of SegWit, a block can hold more than 1 MB of raw data, although typical blocks are around 1 to 2 MB.\nThe Mining page shows both."
    ],
    [
     "Coinbase transaction",
     "The coinbase transaction is the first transaction in every block. It has no normal inputs. It creates the block subsidy according to the rules and pays it, together with all the fees, to the miner. It has nothing to do with the exchange called Coinbase."
    ],
    [
     "Mining and mining pools",
     "Mining is the process in which computers, called miners, compete to add the next block. They try numbers over and over until the block hash meets a very hard target. This takes real electricity and hardware, which is what secures the network, and the winner earns the block reward.\nBecause a single miner rarely wins, most miners join a mining pool. A pool combines computing power and splits the reward in proportion to the contribution of each member. The pool ranking on this website shows which pools found the most blocks."
    ],
    [
     "Hashrate",
     "Hashrate is the total computing power that secures the network, measured in hashes per second. EH/s stands for exahashes per second, which is a billion billion hashes every second. A higher hashrate means stronger security, because attacking the network would need more equipment and energy.\nIt cannot be measured directly. It is estimated from the blocks that are found."
    ],
    [
     "Difficulty and difficulty adjustment",
     "Mining difficulty sets how hard it is to find a valid block. Every 2,016 blocks, which is about two weeks, the network adjusts it. If blocks arrived faster than ten minutes on average, the difficulty goes up. If they arrived slower, it goes down.\nThis keeps blocks arriving about every ten minutes, no matter how many miners join or leave."
    ],
    [
     "Block reward",
     "The block reward is what a miner earns for a block. It consists of the subsidy, which is newly created bitcoin, plus all the transaction fees in the block. The current block subsidy is 3.125 BTC, following the 2024 halving, and it will be reduced again at the next halving.\nAs the subsidy shrinks over the years, fees are expected to become a bigger part of miner income."
    ],
    [
     "Halving",
     "The halving cuts the block subsidy in half every 210,000 blocks, which is about every four years. It is what makes new bitcoin rarer over time and keeps the total supply capped.\nThe Mining page shows how many blocks remain until the next halving, together with an estimated date."
    ],
    [
     "Pool luck",
     "Pool luck compares the blocks that a mining pool actually found with the number expected from its share of the network hashrate over a period. A value of 100 percent matches the expectation. Above 100 percent means more blocks than expected, and below means fewer.\nFinding blocks is random, much like flipping a coin. Even a perfectly working pool can be lucky or unlucky for days. Luck reflects statistical variation, not necessarily the quality of the pool, and over long periods it tends toward 100 percent."
    ],
    [
     "Block health",
     "Block health is a metric shown on this website and is not a Bitcoin protocol term. It compares the transactions in a mined block with the transactions that were expected from the mempool before the block was found. A high value means the block closely matches the expectation.\nA lower value does not mean that something is wrong. A miner may choose transactions differently, may include transactions that were never publicly visible, or the mempool may simply have changed in the meantime."
    ],
    [
     "Nonce and Merkle root",
     "The nonce is a number that miners change over and over while searching for a hash that meets the target. Finding it is the work in mining. The Merkle root is a single fingerprint that summarizes every transaction in the block. If any transaction changes, the Merkle root changes as well."
    ],
    [
     "Chain reorganization and stale block",
     "Sometimes two miners find a valid block at almost the same time. The network briefly has two competing versions, and when the next block is built on one of them, the other is dropped. This switch is called a chain reorganization, or reorg, and the dropped block is called a stale block. Its transactions go back to the mempool unless they are already in the winning block.\nDeep reorganizations are extremely rare, which is why more confirmations mean more safety."
    ],
    [
     "Transaction throughput",
     "Throughput is the number of transactions that the network can process in a given time. On the blockchain itself it is limited by block space, which is roughly one block every ten minutes, each holding a limited amount of data. This is deliberate, to keep running a node affordable.\nFast and high-volume payments are handled by second-layer systems such as the Lightning Network."
    ]
   ]
  ],
  [
   "Lightning Network",
   [
    [
     "Lightning Network",
     "The Lightning Network is a second layer built on top of Bitcoin for fast and inexpensive payments. Instead of recording every payment on the blockchain, two parties open a channel and make many payments between them off-chain. Only the opening and the closing are recorded on the blockchain.\nIt suits small, everyday payments, which typically complete within seconds."
    ],
    [
     "Node and channel",
     "A node is a computer connected to the Lightning Network. A channel is a two-way payment path between two nodes, backed by bitcoin locked inside it.\nThe network is the web of all connected channels, allowing payments to be sent across multiple channels at once."
    ],
    [
     "Channel opening and closing",
     "Opening a channel is an on-chain transaction that locks some bitcoin in a shared account between two nodes. Payments then move the balance back and forth without touching the blockchain. Closing the channel is another on-chain transaction that settles the final balances on the blockchain, which is called on-chain settlement.\nBecause opening and closing are regular Bitcoin transactions, they pay regular Bitcoin fees."
    ],
    [
     "Capacity",
     "The capacity of a channel is the total amount of bitcoin locked in it. The network capacity shown on this website is the total of public channels only. Private channels are not visible, so the real total is higher.\nCapacity is not the same as what you can send in one payment. See Channel liquidity for the reason."
    ],
    [
     "Channel liquidity",
     "Liquidity is how much of the capacity of a channel can be used in each direction. Outbound liquidity is what you can send, and inbound liquidity is what you can receive. If a channel holds 1,000,000 sats and all of it is on your side, you can send but you cannot yet receive.\nWhen a payment is made, that amount moves from one side of the channel to the other. A large capacity therefore does not guarantee that every payment will succeed."
    ],
    [
     "Routing",
     "If you have no direct channel to the receiver, a payment can hop through other nodes whose channels connect you. This is called routing. Each routing node may charge a small fee, and the wallet finds the path automatically.\nThe payment fails if no path has enough liquidity."
    ],
    [
     "Payment invoice",
     "A Lightning invoice is a payment request created by the receiver. It is usually shown as a long text that starts with ln, or as a QR code. It contains the amount, a description, an expiry time, and the information needed to pay.\nAn invoice is normally meant for a single payment and expires after a short time, so do not reuse an old one."
    ],
    [
     "Base fee and proportional fee",
     "A routing node may charge a fixed amount for every payment it forwards, which is the base fee, plus an amount that depends on the payment size, which is the proportional fee. The proportional fee is expressed in parts per million, or ppm.\nFor example, a base fee of 1 sat plus 100 ppm charges 11 sats to forward a payment of 100,000 sats."
    ],
    [
     "Clearnet and Tor",
     "Clearnet is the regular internet, where a node connects through its public IP address, which can reveal roughly where it is. Tor routes traffic through several relays to help conceal the IP address and location of a node.\nTor improves privacy, but it is not a guarantee of absolute anonymity."
    ]
   ]
  ],
  [
   "Using This Website",
   [
    [
     "Explorer",
     "Use the Explorer to search for an address, a TXID, a block hash, or a block height. You can see balances, inputs and outputs, fees, and confirmations.\nSearches are only forwarded to public data providers in order to show the result. This website does not store the addresses or transaction hashes that you search for."
    ],
    [
     "OP_RETURN Decoder",
     "The OP_RETURN Decoder reads the data stored in OP_RETURN outputs. Paste a TXID to read one transaction, a block height or block hash to scan the transactions in a block, an address to check its latest transactions, or a hex script to decode it directly in your browser.\nThe result is shown as text, hex, hex dump, Base64, and JSON when possible, together with the script structure and the protocol if it is recognized. The same page can also turn a short text into OP_RETURN hex. It does not create or broadcast transactions."
    ],
    [
     "Address balance",
     "The balance of an address is the sum of the unspent outputs, or UTXOs, locked to it. Total received and Total sent show everything that ever came in and went out, and the balance is the difference.\nOne person can own many addresses, so the balance of one address is not anyone's total wealth."
    ],
    [
     "Transaction status and confirmations",
     "Status shows whether a transaction is Unconfirmed, meaning it is still waiting in the mempool, or Confirmed, meaning it is included in a block. The number of confirmations is how many blocks have been added since, counting the block that contains the transaction."
    ],
    [
     "Fee estimation",
     "Fee estimates come from public data providers that study the current mempool and recent blocks to guess the fee rate needed to be confirmed within a certain time. They are shown as High, Medium, Low, and No Priority.\nThey change constantly and cannot guarantee a confirmation time."
    ],
    [
     "Converter",
     "The Converter calculates values between bitcoin, its smaller units such as satoshis, and local currencies. It also includes a calculator for the cost of sending bitcoin. Exchange rates are estimates based on the latest snapshot and may differ slightly from what an exchange offers."
    ],
    [
     "Wallet tag",
     "A wallet tag is a personal label that you can attach to an address in the Explorer, for example My savings. Tags are stored only in your browser and are never sent to a server, so they disappear if you clear your browser data or use another device."
    ],
    [
     "Update time and real-time",
     "The time at the top of the page shows when price and fee data were last updated. Stale data means it has not been updated for a while. Real-time means that new blocks and transactions appear automatically, without reloading the page."
    ]
   ]
  ],
  [
   "OP_RETURN",
   [
    [
     "How to read OP_RETURN results",
     "Every result in the Explorer and the OP_RETURN Decoder shows a data type label, an output number, a size in bytes, several tabs for the data, and the full script of the output. This section explains what these terms mean.\nThe tabs shown depend on the data. The Text tab only exists when the data reads as text, the JSON tab only when the text is valid JSON, and the Runes tab only when the data is a runestone. Hex dump, Base64, and JSON are only available in the OP_RETURN Decoder."
    ],
    [
     "Data type (Text, Binary, Mixed)",
     "The colored label at the top of a result shows the data type.\nText means all of the data reads as UTF-8 text, so it is most likely a message or a note.\nBinary means the data is not plain text. It may be a hash, encoded numbers, or raw protocol data, so it is shown as hex.\nMixed means the data is made of several pushes. Some read as text and some are binary.\nWhen the format is recognized, the label shows the name of the protocol instead. See the entry Recognized protocols."
    ],
    [
     "Output number",
     "The label Output #n shows the position of the output that holds the OP_RETURN inside the transaction, counted from 0. So Output #0 is the first output and Output #2 is the third output.\nIn block or address scan results, the TXID of the transaction is shown next to the label and can be clicked to open that transaction."
    ],
    [
     "Byte and sat",
     "The byte number is the size of the data. One byte is written as two hex characters, and this number is the data size after all pushes are combined.\nThe sat number is the value of the output in satoshis, where 100,000,000 sat equal 1 BTC. An OP_RETURN output usually carries 0 sat, so the sat number only appears when the value is above 0."
    ],
    [
     "Push",
     "A push is one piece of data inside a script. An OP_RETURN can hold several pushes, and the decoder joins their contents so they can be shown as one piece of data.\nThe Structure tab shows each push separately."
    ],
    [
     "Script",
     "The script is the full content of the output in hex. An OP_RETURN script starts with 6a, which is the OP_RETURN opcode, followed by the data.\nIn results, a long script is shortened with an ellipsis, and the copy button next to it copies the script."
    ],
    [
     "OP_RETURN script and Raw data",
     "These two labels appear in the OP_RETURN Decoder for content that you paste yourself.\nOP_RETURN script means the script you pasted. It is read starting from the OP_RETURN opcode (6a).\nRaw data means the hex data you pasted, read as it is without a script."
    ],
    [
     "Tabs Text, Hex, Hex dump, Base64, and JSON",
     "Text shows the data as UTF-8 text, the standard way of writing letters and symbols used by almost every website.\nHex shows every byte of data as two characters from 0 to 9 and a to f. This is the original form of the data before it is translated.\nHex dump lists bytes in rows of 16. The left column is the row position (offset in hex), the middle is the hex content, and the right shows readable characters.\nBase64 writes data as letters, numbers, and the plus or slash signs so it is shorter and easier to copy.\nJSON is a structured data format that many applications use. This tab appears because the text is valid JSON."
    ],
    [
     "Structure tab",
     "Structure splits the script into single elements, which are opcodes and each data push, together with their position and length. The table columns mean the following.\n# is the order number of the element inside the script.\nOffset is the byte position where the element starts, counted from the start of the script and beginning at 0.\nElement is the opcode name or push type at that position.\nLength is the number of bytes of data that the element carries.\nText is the content of the data when it reads as UTF-8 text.\nData is the content of the data in hex form.\nAn exclamation mark (!) means the push is cut short because its stated length is longer than the rest of the script."
    ],
    [
     "Opcodes in OP_RETURN outputs",
     "An opcode is a small command inside a script. In the Structure tab you may find the following opcodes.\nOP_RETURN (6a) marks this output as unspendable. The data after it is only a note stored on the blockchain.\nOP_PUSHBYTES_n pushes n bytes of data, with n from 1 to 75.\nOP_PUSHDATA1 pushes data of 76 to 255 bytes. One byte after the opcode states the length of the data.\nOP_PUSHDATA2 pushes data of 256 to 65,535 bytes. Two bytes after the opcode state the length of the data.\nOP_PUSHDATA4 pushes even larger data. Four bytes after the opcode state the length of the data.\nOP_0 pushes an empty value, which is the number zero.\nOP_1 to OP_16 push a small number matching their name, not ordinary data. OP_1NEGATE pushes the number minus 1.\nOP_13 pushes the number 13. In an OP_RETURN, 6a 5d is the marker of a runestone of the Runes protocol.\nOP_0x.. is another opcode without a special name in this table. Its hexadecimal code follows the name."
    ],
    [
     "Recognized protocols",
     "When the start of the data matches the marker of a protocol, the data type label is replaced with the name of that protocol.\nRunes is a fungible token protocol on Bitcoin. Its script starts with 6a 5d and its content is encoded numbers, so it is shown as hex and translated in the Runes tab.\nOmni Layer is marked by an omni marker at the start of the data. This protocol was widely used for tokens such as USDT.\nCounterparty is marked by a CNTRPRTY marker at the start of the data. This protocol is used for assets and tokens.\nOpen Assets is marked by an Open Assets marker at the start of the data. This protocol is an early generation of colored coins.\nProof of Existence is marked by a DOCPROOF marker at the start of the data. It is usually followed by a document hash as proof that the document already existed at the time of the block where this data is recorded.\nRSK merge-mining is marked by an RSKBLOCK marker at the start of the data, used by the RSK sidechain for merge-mining.\nWitness commitment is the SegWit witness commitment in a coinbase transaction. It holds a 32-byte hash that binds the witness data to the block."
    ],
    [
     "Runes tab and runestone types",
     "The Runes tab shows the content of a runestone, which is Runes protocol data in an OP_RETURN output. The Type row shows what this runestone does, which is creating a new rune (etching), issuing an existing rune (mint), or moving runes (transfer).\nEtching means creating a new rune. The ID of this rune will later be the block number and transaction number where this etching is confirmed.\nMint means issuing more of a rune that was created earlier, following the rules set by its creator. A rune ID is the block number and transaction number where the rune was created.\nTransfer means moving a rune to a specific output.\nRunes only became active at block 840,000, so an ID with a lower block number is not valid.\nThis tab is read by a simple decoder in the browser, so the result may differ from the official Runes indexer."
    ],
    [
     "Etching terms in the Runes tab",
     "Rune name is the unique name of the rune, made of the letters A to Z. A dot inside the name is only a separator that makes it easier to read.\nDivisibility is how many digits after the decimal point this rune may use. A value of 8 means it can be split into 8 decimal places, like bitcoin.\nSymbol is a single short character used as the symbol of the rune, similar to a currency sign.\nPremine is the amount of rune minted straight to its creator when the rune is created, before minting opens to the public.\nTurbo is a flag from the creator saying this rune opts in to future changes of the Runes protocol rules.\nAmount per mint is the amount of rune received each time one mint succeeds.\nMint cap is the total number of times this rune may be minted. Once the cap is reached, minting closes.\nStart block is the earliest block number at which minting is allowed, and End block is the last block number that still accepts mints.\nStart offset means minting only opens this many blocks after the rune was created, and End offset means minting closes this many blocks after the rune was created.\nCreated in block is the block number where this rune etching was confirmed, and Time is the time of that block.\nEtching transaction is the transaction that created this rune, which is its root. Open it to trace further."
    ],
    [
     "Mint rune, Pointer, and Edict",
     "Mint rune is the ID of the rune being minted. The Find rune name button next to it shows the name and rules of that rune.\nPointer is the output number that receives runes that were not given a specific destination.\nAn edict is a transfer command inside the runestone. Each row names which rune (Rune ID), how much (Amount), and which output number it is sent to (Output). An amount of All remaining means all of the remaining rune is sent."
    ]
   ]
  ],
  [
   "Testnet5",
   [
    [
     "What is Testnet5",
     "Testnet5 is a public Bitcoin test network. It works much like the main network but its coins have no monetary value, so developers and users can try things without risking real money.\nIt can be reset at any time, so do not rely on its history lasting forever."
    ],
    [
     "Testnet5 addresses",
     "Testnet5 addresses usually start with tb1. Older formats start with m, n, or 2. They are not the same as main network addresses, which start with bc1, 1, or 3.\nNever send real bitcoin to a test address."
    ],
    [
     "Testnet5 explorer",
     "Open the Testnet5 page to search an address, TXID, block hash, or block height. It also shows the latest blocks, a chain summary, pool statistics, and faucet status.\nEvery result has its own link, such as /testnet5/address/ or /testnet5/hash/, which you can copy and share."
    ],
    [
     "Testnet5 faucet",
     "A faucet gives out a small amount of test coins for free so you can try sending transactions. It may be empty or unavailable at times. Test coins should never be bought or sold."
    ]
   ]
  ]
 ],
 "sources": {
  "title": "Further Reading",
  "intro": "These pages are free to read online and explain Bitcoin terms in more detail.",
  "items": [
   [
    "Bitcoin.org Vocabulary",
    "https://bitcoin.org/en/vocabulary?utm_source=mempool.my.id",
    "Short definitions of many common Bitcoin terms."
   ],
   [
    "Bitcoin.org Developer Guide",
    "https://developer.bitcoin.org/devguide/?utm_source=mempool.my.id",
    "A deeper explanation of how transactions, blocks, mining, and the network work."
   ],
   [
    "Bitcoin Wiki",
    "https://en.bitcoin.it/wiki/Main_Page?utm_source=mempool.my.id",
    "A community encyclopedia with articles on almost every Bitcoin topic."
   ],
   [
    "Learn Me A Bitcoin",
    "https://learnmeabitcoin.com/beginners/?utm_source=mempool.my.id",
    "Beginner friendly guides with clear diagrams."
   ],
   [
    "Bitcoin Optech Topics",
    "https://bitcoinops.org/en/topics/?utm_source=mempool.my.id",
    "Explanations of topics such as Replace-By-Fee, CPFP, and SegWit."
   ],
   [
    "Mempool.space FAQ",
    "https://mempool.space/docs/faq?utm_source=mempool.my.id",
    "Answers about the mempool, fees, and block data, similar to what this website shows."
   ],
   [
    "Lightning Labs Documentation",
    "https://docs.lightning.engineering/?utm_source=mempool.my.id",
    "Explanations of channels, liquidity, routing, and fees on the Lightning Network."
   ]
  ]
 }
};
