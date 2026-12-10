// Konten halaman /knowledge
export default {
 "title": "Knowledge Base",
 "intro": "Reference for Bitcoin terminology and the data presented on this website.",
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
     "Bitcoin is a digital currency that operates on an open network without a bank or central operator. Its total supply is limited to 21 million coins."
    ],
    [
     "Satoshi",
     "A satoshi is the smallest unit of bitcoin. One bitcoin equals 100,000,000 satoshis."
    ],
    [
     "Address",
     "An address is the destination used to receive bitcoin. You may share it with the sender, much like an account number."
    ],
    [
     "Private key and seed phrase",
     "These are the secrets that control your funds. Never disclose them to anyone. This website will never ask for them."
    ],
    [
     "Wallet",
     "A wallet is an application or device that stores your keys and signs your transactions."
    ],
    [
     "UTXO",
     "An unspent transaction output is an amount of bitcoin that has not yet been spent. The balance of an address is the sum of its unspent outputs."
    ]
   ]
  ],
  [
   "Transactions and Fees",
   [
    [
     "Transaction and TXID",
     "A transaction transfers bitcoin from one party to another. Each one has a unique identifier called a TXID."
    ],
    [
     "Inputs and outputs",
     "Inputs are the funds being spent. Outputs are the destinations, including any change returned to the sender."
    ],
    [
     "Mempool",
     "The mempool holds transactions that have been broadcast but are not yet included in a block."
    ],
    [
     "Confirmation",
     "A transaction receives its first confirmation when it is included in a block. Every following block adds one more."
    ],
    [
     "Fee rate",
     "The fee rate is measured in satoshis per virtual byte, written as sat/vB. A higher rate is usually confirmed sooner."
    ],
    [
     "Virtual size and weight",
     "Both describe how much block space a transaction uses. A block is limited to 4,000,000 weight units."
    ],
    [
     "High, Medium and Low",
     "These are estimated fee rates for different confirmation speeds. They are estimates and not a guarantee."
    ],
    [
     "Replace-By-Fee",
     "Replace-By-Fee allows an unconfirmed transaction to be sent again with a higher fee."
    ]
   ]
  ],
  [
   "Blocks and Mining",
   [
    [
     "Block and block height",
     "A block is a group of confirmed transactions. Its height is its position in the blockchain."
    ],
    [
     "Block hash",
     "A block hash is the unique fingerprint of a block."
    ],
    [
     "Mining and mining pools",
     "Miners compete to add new blocks. A mining pool combines the computing power of many miners and shares the reward."
    ],
    [
     "Hashrate",
     "Hashrate is the total computing power that secures the network."
    ],
    [
     "Difficulty adjustment",
     "Every 2,016 blocks the network adjusts the difficulty so that blocks continue to arrive about every ten minutes."
    ],
    [
     "Block reward",
     "The miner of a block receives newly issued coins, known as the subsidy, together with the transaction fees."
    ],
    [
     "Halving",
     "The subsidy is cut in half every 210,000 blocks. It currently stands at 3.125 BTC."
    ],
    [
     "Pool luck",
     "Pool luck compares the blocks a pool has found with the number expected from its hashrate. A value of 100% matches the expectation."
    ],
    [
     "Block health",
     "Block health shows how closely a mined block matches the block predicted from the mempool."
    ],
    [
     "Nonce and Merkle root",
     "The nonce is a number that miners change while searching for a valid hash. The Merkle root summarizes every transaction in the block."
    ]
   ]
  ],
  [
   "Lightning Network",
   [
    [
     "Lightning Network",
     "The Lightning Network is a second layer built on Bitcoin for fast and inexpensive payments."
    ],
    [
     "Node and channel",
     "A node is a computer that takes part in the network. A channel is a payment path between two nodes."
    ],
    [
     "Capacity",
     "Capacity is the amount of bitcoin committed to public channels."
    ],
    [
     "Base fee and proportional fee",
     "A routing node may charge a fixed amount, plus an amount based on the size of the payment."
    ],
    [
     "Clearnet and Tor",
     "Clearnet is an ordinary internet connection. Tor is a network that conceals the location of its users."
    ]
   ]
  ],
  [
   "Using This Website",
   [
    [
     "Explorer",
     "Use the Explorer to search for an address, TXID, block hash or block height."
    ],
    [
     "Converter",
     "The Converter calculates values between bitcoin, satoshis and local currencies. Exchange rates are estimates."
    ],
    [
     "Update time and real-time",
     "The time shows when price and fee data were last updated. Real-time means that new blocks and transactions appear automatically."
    ]
   ]
  ]
 ]
};
