// Glosarium halaman /learn: [istilah, penjelasan]
export default {
  title: "Learn Bitcoin",
  intro: "Plain-language answers for every term on this site.",
  search: "Search a term, e.g. mempool",
  empty: "No matching term.",
  cats: [
    ["Basics", [
      ["What is Bitcoin?", "Digital money that runs on a public network, with no bank in the middle. Supply is capped at 21 million."],
      ["Satoshi (sat)", "The smallest unit. 1 BTC = 100,000,000 sats."],
      ["Address", "Where bitcoin is received, similar to an account number. It is safe to share."],
      ["Private key and seed phrase", "The secret that controls your funds. Never share it with anyone, including this site."],
      ["Wallet", "An app or device that stores your keys and signs transactions."],
      ["UTXO", "An unspent piece of bitcoin. Your balance is the total of your UTXOs."]
    ]],
    ["Transactions and fees", [
      ["Transaction and TXID", "A transfer of bitcoin. The TXID is its unique ID."],
      ["Input and output", "Inputs are the coins being spent; outputs are where they go, including change."],
      ["Mempool", "The waiting room for transactions that are not yet in a block."],
      ["Confirmation", "A transaction in a block has 1 confirmation. Each new block adds one more."],
      ["Fee and sat/vB", "What you pay miners. The rate is satoshis per virtual byte; higher usually confirms sooner."],
      ["vByte and weight", "Measures of transaction size. A block holds at most 4,000,000 weight units."],
      ["High, Medium, Low", "Estimated fee rates for faster or slower confirmation. They are not guarantees."],
      ["RBF (replacement)", "Resending an unconfirmed transaction with a higher fee."]
    ]],
    ["Blocks and mining", [
      ["Block and block height", "A batch of transactions. Height is its position in the chain."],
      ["Block hash", "The fingerprint of a block."],
      ["Mining and mining pool", "Computers compete to add blocks. A pool combines their power and splits the reward."],
      ["Hashrate", "Total computing power securing the network."],
      ["Difficulty adjustment", "Every 2,016 blocks the difficulty changes to keep blocks about 10 minutes apart."],
      ["Block reward", "New coins (subsidy) plus transaction fees, paid to the miner."],
      ["Halving", "Every 210,000 blocks the subsidy is cut in half. It is currently 3.125 BTC."],
      ["Pool luck", "Blocks found compared with what the pool’s hashrate predicts. 100% is as expected."],
      ["Block health", "How closely a block matches the prediction made from the mempool."],
      ["Nonce and Merkle root", "The nonce is the number miners vary; the Merkle root summarizes all transactions in a block."]
    ]],
    ["Lightning Network", [
      ["Lightning Network", "A layer on top of Bitcoin for fast, low-cost payments."],
      ["Node and channel", "A node is a computer in the network; a channel is a payment link between two nodes."],
      ["Capacity", "The amount of BTC locked in public channels."],
      ["Base fee and fee rate", "A fixed charge plus a charge proportional to the amount routed."],
      ["Clearnet and Tor", "A normal internet connection, or an anonymizing network."]
    ]],
    ["Using this site", [
      ["Explorer", "Search an address, TXID, block hash or block height."],
      ["Converter", "Converts between BTC, sats and local currencies. Rates are estimates."],
      ["“2 min ago” and real-time", "The time shows when price and fee data were last updated. Real-time means new blocks and transactions arrive automatically."]
    ]],
  ],
};
