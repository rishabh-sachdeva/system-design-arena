import { arrow, box, type Topic } from "./types.ts";

export const storageTopics: Topic[] = [
  {
    slug: "sql-or-nosql",
    title: "SQL or NoSQL",
    group: "Storing data",
    summary: "Choose a database by how you will read and write the data.",
    sections: [
      {
        title: "SQL: tables that connect",
        points: [
          "Data sits in tables with fixed columns, and you can join them in almost any way.",
          "Transactions make several changes succeed or fail together. That matters for payments and bookings.",
          "A strong default. One well-tuned server goes a long way.",
        ],
        alt: "A users table and an orders table, linked because each order stores a user ID.",
        diagram: {
          type: "boxes",
          height: 120,
          boxes: [
            box("o", "orders\nid, user_id, total", 80, 60, "database", {
              width: 124,
            }),
            box("u", "users\nid, name, email", 285, 60, "database", {
              width: 120,
            }),
          ],
          arrows: [arrow("o", "u", "user_id")],
        },
      },
      {
        title: "NoSQL: built for one way of reading",
        points: [
          "You store data in the shape you will read it, so each read is a simple lookup.",
          "Many are built to spread across servers, which helps with very large data or write volume.",
          "In return, joins and questions you did not plan for are harder.",
        ],
        alt: "Four kinds of NoSQL database: key-value, document, wide-column and graph, each with an example use.",
        diagram: {
          type: "boxes",
          height: 150,
          boxes: [
            box("k", "Key-value\nsessions, carts", 92, 38, "database", {
              width: 150,
            }),
            box("d", "Document\nprofiles, catalogs", 268, 38, "database", {
              width: 150,
            }),
            box("w", "Wide-column\nmessages, events", 92, 112, "database", {
              width: 150,
            }),
            box("g", "Graph\nfriends, routes", 268, 112, "database", {
              width: 150,
            }),
          ],
          arrows: [],
        },
      },
      {
        title: "Using both",
        points: [
          "Real systems often mix them. Each kind of data goes where it fits best.",
          "Every extra database is one more thing to run, so start with one and add others for a reason.",
        ],
        alt: "A service stores orders in a SQL database, sessions in a key-value store and videos in object storage.",
        diagram: {
          type: "boxes",
          height: 190,
          boxes: [
            box("s", "Service", 55, 95),
            box("a", "SQL\norders", 295, 32, "database", { width: 100 }),
            box("b", "Key-value\nsessions", 295, 95, "cache", { width: 100 }),
            box("c", "Object storage\nvideos", 295, 158, "object-storage", {
              width: 100,
            }),
          ],
          arrows: [arrow("s", "a"), arrow("s", "b"), arrow("s", "c")],
        },
      },
    ],
    interview: [
      "List your main queries first, then choose. Avoid \"NoSQL because it scales\".",
      "Say whether you need transactions, and for which action.",
      "Name one thing your choice makes harder.",
    ],
    study: [
      {
        title: "What is NoSQL?",
        source: "AWS",
        url: "https://aws.amazon.com/nosql/",
      },
      {
        title: "First steps for modeling in DynamoDB",
        source: "AWS",
        url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/bp-general-nosql-design.html",
      },
      {
        title: "Designing Data-Intensive Applications",
        source: "Book by Martin Kleppmann",
        url: "https://dataintensive.net/",
      },
    ],
    practice: ["design-ticket-booking", "design-realtime-chat"],
  },
  {
    slug: "database-indexes",
    title: "Database indexes",
    group: "Storing data",
    summary:
      "An index is a sorted shortcut to your data, like the one at the back of a book.",
    sections: [
      {
        title: "Finding a row quickly",
        points: [
          "Without an index, the database may read every row to find one.",
          "Most indexes are B-trees: sorted, and only a few levels deep even with millions of rows.",
          "Each level narrows the search, so a lookup takes a handful of steps.",
        ],
        alt: "Looking up 42 in a B-tree: the top level points to the 31 to 60 branch, then to the 41 to 50 block, which points to the row.",
        diagram: {
          type: "boxes",
          height: 226,
          boxes: [
            box("r", "1 to 90", 180, 25, "search", { plain: true }),
            box("a", "1 to 30", 60, 90, "search", { off: true, plain: true }),
            box("b", "31 to 60", 180, 90, "search", { plain: true }),
            box("c", "61 to 90", 300, 90, "search", { off: true, plain: true }),
            box("d", "41 to 50", 180, 150, "search", { plain: true }),
            box("x", "Row 42", 180, 201, "database", { width: 84 }),
          ],
          arrows: [
            arrow("r", "b"),
            arrow("b", "d"),
            arrow("d", "x"),
            arrow("r", "a", undefined, true),
            arrow("r", "c", undefined, true),
          ],
          notes: [{ text: "Find 42", x: 60, y: 25 }],
        },
      },
      {
        title: "Order matters",
        points: [
          "An index on (user, date) is sorted by user, then by date within each user.",
          "It is great for \"this user's latest posts\", and little help for \"all posts today\".",
          "Put the columns you match exactly first, and the one you sort by or compare last.",
        ],
        alt: "An index sorted by user then date keeps all of Ana's entries together, but entries from Dec 3 are scattered.",
        diagram: {
          type: "boxes",
          height: 220,
          boxes: [
            box("a", "Ana, Dec 1", 110, 27, "search", { width: 130, plain: true }),
            box("b", "Ana, Dec 3", 110, 70, "search", { width: 130, plain: true }),
            box("c", "Ben, Dec 2", 110, 113, "search", { width: 130, plain: true }),
            box("d", "Ben, Dec 3", 110, 156, "search", { width: 130, plain: true }),
          ],
          arrows: [],
          notes: [
            { text: "Ana: side by side", x: 268, y: 48 },
            { text: "Dec 3: scattered", x: 268, y: 113 },
            { text: "Index on (user, date)", x: 110, y: 200 },
          ],
        },
      },
      {
        title: "The cost",
        points: [
          "Every write must also update the indexes on that table, so each one slows writes a little.",
          "Indexes take up disk space and memory.",
          "Add them for queries you really run, and remove unused ones.",
        ],
        alt: "One new row causes a write to the table and to each of its two indexes.",
        diagram: {
          type: "boxes",
          height: 180,
          boxes: [
            box("w", "1 new row", 60, 90, "client", { width: 90 }),
            box("t", "Table", 290, 30, "database", { width: 110 }),
            box("i", "Index on email", 290, 90, "search", { width: 110, plain: true }),
            box("j", "Index on date", 290, 150, "search", { width: 110, plain: true }),
          ],
          arrows: [
            arrow("w", "t", "write"),
            arrow("w", "i", "write"),
            arrow("w", "j", "write"),
          ],
        },
      },
    ],
    interview: [
      "Name the exact index each main query needs.",
      "Mention the write cost, especially in write-heavy systems.",
      "Try an index before reaching for sharding. It is often enough.",
    ],
    study: [
      {
        title: "Use The Index, Luke",
        source: "Free online book",
        url: "https://use-the-index-luke.com/",
      },
      {
        title: "Introduction to indexes",
        source: "PostgreSQL",
        url: "https://www.postgresql.org/docs/current/indexes-intro.html",
      },
      {
        title: "Multicolumn indexes",
        source: "PostgreSQL",
        url: "https://www.postgresql.org/docs/current/indexes-multicolumn.html",
      },
    ],
    practice: ["design-news-feed", "design-search-autocomplete"],
  },
  {
    slug: "replication",
    title: "Replication",
    group: "Storing data",
    summary:
      "Keep copies of the same data on several servers, for safety and faster reads.",
    sections: [
      {
        title: "One leader, several followers",
        points: [
          "All writes go to the leader, which sends the changes on to its followers.",
          "Reads can go to any follower, so adding followers adds read capacity.",
          "It does not add write capacity. The leader still handles every write.",
        ],
        alt: "The service writes to the leader, which copies changes to two followers. Reads come from the followers.",
        diagram: {
          type: "boxes",
          height: 200,
          boxes: [
            box("s", "Service", 180, 25),
            box("l", "Leader", 180, 100, "database"),
            box("a", "Follower 1", 60, 170, "database"),
            box("b", "Follower 2", 300, 170, "database"),
          ],
          arrows: [
            arrow("s", "l", "write"),
            arrow("l", "a", "copy", true),
            arrow("l", "b", "copy", true),
            arrow("s", "a", "read"),
            arrow("s", "b", "read"),
          ],
        },
      },
      {
        title: "Followers can be behind",
        points: [
          "Copying usually takes a moment. This delay is replication lag.",
          "Someone may save a change, reload, and see the old version.",
          "A common fix: for a short time, send people to the leader to read what they just changed.",
        ],
        alt: "A user saves a new name to the leader, then reads the old name from a follower that has not caught up.",
        diagram: {
          type: "boxes",
          height: 170,
          boxes: [
            box("u", "User", 55, 85, "client"),
            box("l", "Leader\nname: Sam", 300, 35, "database", { width: 96 }),
            box("f", "Follower\nname: Alex", 300, 135, "database", {
              width: 96,
            }),
          ],
          arrows: [
            arrow("u", "l", "1. save Sam"),
            arrow("u", "f", "2. read Alex"),
            arrow("l", "f", "late", true),
          ],
        },
      },
      {
        title: "When the leader fails",
        points: [
          "A follower is promoted to leader, and writes move to it. This is failover.",
          "Asynchronous copying is fast, but the newest writes can be lost in a failover.",
          "Synchronous copying waits for a follower to confirm. It is safer, and slower.",
        ],
        alt: "The old leader has failed. Follower 1 is promoted to leader and follower 2 now copies from it.",
        diagram: {
          type: "boxes",
          height: 170,
          boxes: [
            box("s", "Service", 50, 110),
            box("l", "Old leader\nfailed", 180, 32, "database", { off: true }),
            box("a", "New leader", 180, 110, "database"),
            box("b", "Follower 2", 312, 110, "database"),
          ],
          arrows: [
            arrow("s", "a", "write"),
            arrow("a", "b", "copy", true),
          ],
        },
      },
    ],
    interview: [
      "Use followers when reads far outnumber writes.",
      "Say which reads can be slightly old, and which cannot.",
      "Replication is not a backup. A bad delete is copied too.",
    ],
    study: [
      {
        title: "High availability and replication",
        source: "PostgreSQL",
        url: "https://www.postgresql.org/docs/current/high-availability.html",
      },
      {
        title: "Designing Data-Intensive Applications",
        source: "Book by Martin Kleppmann",
        url: "https://dataintensive.net/",
      },
    ],
    practice: ["design-url-shortener", "design-file-sync"],
  },
  {
    slug: "sharding",
    title: "Sharding",
    group: "Storing data",
    summary:
      "Split one large database into smaller parts, each on its own server.",
    sections: [
      {
        title: "Split by a key",
        points: [
          "Each row lives on one shard, chosen by a shard key such as the user ID.",
          "Both storage and write capacity grow as you add shards.",
          "Shards usually have their own copies too, so sharding and replication go together.",
        ],
        alt: "A router sends each request to one of three shards, based on the user ID.",
        diagram: {
          type: "boxes",
          height: 180,
          boxes: [
            box("s", "Service", 50, 90),
            box("r", "Router\nby user ID", 175, 90, "load-balancer", {
              width: 90,
            }),
            box("a", "Shard 1", 312, 30, "database"),
            box("b", "Shard 2", 312, 90, "database"),
            box("c", "Shard 3", 312, 150, "database"),
          ],
          arrows: [
            arrow("s", "r"),
            arrow("r", "a"),
            arrow("r", "b"),
            arrow("r", "c"),
          ],
        },
      },
      {
        title: "By range or by hash",
        points: [
          "Range: neighbors stay together, so \"all of December\" is one quick read. New data can pile onto one shard.",
          "Hash: scramble the key to spread rows evenly. Reading a range then means asking every shard.",
        ],
        alt: "By range, all of today's writes go to the October to December shard. By hash, they spread across both shards.",
        diagram: {
          type: "boxes",
          height: 220,
          boxes: [
            box("a", "Today's writes", 70, 55, "client", { width: 104 }),
            box("b", "Jan to Sep", 295, 30, "database", { width: 100 }),
            box("c", "Oct to Dec", 295, 80, "database", { width: 100 }),
            box("d", "Today's writes", 70, 165, "client", { width: 104 }),
            box("e", "Shard 1", 295, 140, "database", { width: 100 }),
            box("f", "Shard 2", 295, 190, "database", { width: 100 }),
          ],
          arrows: [
            arrow("a", "c", "range"),
            arrow("d", "e", "hash"),
            arrow("d", "f", "hash"),
          ],
        },
      },
      {
        title: "What gets harder",
        points: [
          "Hot shards: one celebrity account can overload a single shard.",
          "Questions that cross shards must ask all of them, then combine the answers.",
          "Transactions across shards are slow and complicated, so keep related data together.",
        ],
        alt: "Shard 2 holds a celebrity account and receives most of the traffic, while shards 1 and 3 are quiet.",
        diagram: {
          type: "boxes",
          height: 190,
          boxes: [
            box("r", "Router", 60, 95, "load-balancer"),
            box("a", "Shard 1\n5% of reads", 290, 32, "database", { width: 110 }),
            box("b", "Shard 2\n90% of reads", 290, 95, "cache", { width: 110 }),
            box("c", "Shard 3\n5% of reads", 290, 158, "database", {
              width: 110,
            }),
          ],
          arrows: [
            arrow("r", "a", undefined, true),
            arrow("r", "b", "celebrity"),
            arrow("r", "c", undefined, true),
          ],
        },
      },
    ],
    interview: [
      "Try indexes, caching, read copies and a bigger server first. Sharding is hard to undo.",
      "Name your shard key, and check that your main query needs only one shard.",
      "Say how you would deal with a hot key.",
    ],
    study: [
      {
        title: "Sharding pattern",
        source: "Microsoft",
        url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/sharding",
      },
      {
        title: "Sharding",
        source: "MongoDB",
        url: "https://www.mongodb.com/docs/manual/sharding/",
      },
      {
        title: "Vitess documentation",
        source: "Sharding for MySQL",
        url: "https://vitess.io/docs/",
      },
    ],
    practice: ["design-realtime-chat", "design-url-shortener"],
  },
  {
    slug: "consistent-hashing",
    title: "Consistent hashing",
    group: "Storing data",
    summary:
      "Assign keys to servers so that adding or removing one moves only a few keys.",
    sections: [
      {
        title: "The problem with simple hashing",
        points: [
          "The simple way: server = hash(key) % number of servers.",
          "Change the number of servers and most answers change. Going from 3 to 4 moves about 75% of keys.",
          "For a cache, that means a flood of misses all at once.",
        ],
        alt: "A key with hash 11 goes to server 2 when there are 3 servers, but to server 3 when there are 4.",
        diagram: {
          type: "boxes",
          height: 150,
          boxes: [
            box("k", "Key\nhash 11", 55, 75, "client"),
            box("a", "Server 2", 300, 30),
            box("b", "Server 3", 300, 120),
          ],
          arrows: [
            arrow("k", "a", "11 % 3 = 2"),
            arrow("k", "b", "11 % 4 = 3"),
          ],
        },
      },
      {
        title: "Put everything on a ring",
        points: [
          "Hash servers and keys onto the same circle.",
          "Each key belongs to the first server clockwise from it.",
        ],
        alt: "A ring with servers A, B and C. Key 1 belongs to B, key 2 to C and key 3 to A, each the next server clockwise.",
        diagram: {
          type: "ring",
          servers: [
            { name: "A", angle: 0 },
            { name: "B", angle: 120 },
            { name: "C", angle: 240 },
          ],
          keys: [
            { name: "key 1", angle: 50 },
            { name: "key 2", angle: 165 },
            { name: "key 3", angle: 290 },
          ],
        },
      },
      {
        title: "Adding a server",
        points: [
          "A new server takes over only the keys just before it on the ring. Everything else stays put.",
          "With N servers, about 1 in N keys moves.",
          "If a server fails, its keys pass to the next one clockwise.",
        ],
        alt: "Server D joins between B and C. Key 2 moves from C to D, while keys 1 and 3 stay where they were.",
        diagram: {
          type: "ring",
          servers: [
            { name: "A", angle: 0 },
            { name: "B", angle: 120 },
            { name: "D", angle: 203, isNew: true },
            { name: "C", angle: 240 },
          ],
          keys: [
            { name: "key 1", angle: 50 },
            { name: "key 2", angle: 165 },
            { name: "key 3", angle: 290 },
          ],
        },
      },
      {
        title: "Virtual nodes",
        points: [
          "With few servers, the gaps on the ring are uneven, so some get far more keys.",
          "Give each server many points on the ring. The load evens out.",
          "A bigger server can simply have more points.",
        ],
        alt: "Servers A, B and C each appear at three places around the ring.",
        diagram: {
          type: "ring",
          servers: [
            { name: "A", angle: 0 },
            { name: "C", angle: 42 },
            { name: "B", angle: 78 },
            { name: "A", angle: 125 },
            { name: "B", angle: 160 },
            { name: "C", angle: 203 },
            { name: "B", angle: 240 },
            { name: "A", angle: 283 },
            { name: "C", angle: 322 },
          ],
          keys: [],
        },
      },
    ],
    interview: [
      "Bring it up for distributed caches, sharded stores and sticky connections.",
      "Explain the benefit in one line: changing servers moves few keys.",
      "Mention virtual nodes before you are asked about uneven load.",
    ],
    study: [
      {
        title: "Consistent hashing",
        source: "Tom White",
        url: "https://tom-e-white.com/2007/11/consistent-hashing.html",
      },
      {
        title: "Dynamo: Amazon's highly available key-value store",
        source: "Paper",
        url: "https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf",
      },
      {
        title: "How Cassandra uses it",
        source: "Apache Cassandra",
        url: "https://cassandra.apache.org/doc/latest/cassandra/architecture/dynamo.html",
      },
    ],
    practice: ["design-rate-limiter", "design-web-crawler"],
  },
  {
    slug: "cap-theorem",
    title: "Consistency and the CAP theorem",
    group: "Storing data",
    summary:
      "When servers cannot reach each other, choose between correct answers and always answering.",
    sections: [
      {
        title: "When the network splits",
        points: [
          "Copies of your data sit on different servers, and sooner or later the link between them breaks.",
          "This is a partition (the P). You cannot opt out of it, only decide how to behave.",
        ],
        alt: "Two replicas cannot reach each other. One has a new balance of 50, the other still has 100.",
        diagram: {
          type: "boxes",
          height: 180,
          boxes: [
            box("u", "User 1", 75, 30, "client"),
            box("v", "User 2", 285, 30, "client"),
            box("a", "Replica A\nbalance 50", 75, 130, "database", {
              width: 100,
            }),
            box("b", "Replica B\nbalance 100", 285, 130, "database", {
              width: 100,
              off: true,
            }),
          ],
          arrows: [
            arrow("u", "a", "spend 50"),
            arrow("v", "b", "read"),
            arrow("a", "b", "link broken", true),
          ],
        },
      },
      {
        title: "Pick one during the split",
        points: [
          "Consistency (CP): refuse to answer rather than risk being wrong. Right for payments and seat booking.",
          "Availability (AP): answer with what you have, and sort out differences later. Right for likes and feeds.",
          "With no partition, you can have both. The everyday trade-off is then consistency against speed.",
        ],
        alt: "During a split, a CP system returns an error while an AP system returns an answer that may be old.",
        diagram: {
          type: "boxes",
          height: 160,
          boxes: [
            box("q", "Read during\na split", 62, 80, "client", { width: 96 }),
            box("c", "CP\nerror, try again", 285, 35, "cache", { width: 124, plain: true }),
            box("a", "AP\nmay be old", 285, 125, "service", { width: 124 }),
          ],
          arrows: [
            arrow("q", "c", "be correct"),
            arrow("q", "a", "always answer"),
          ],
        },
      },
      {
        title: "Quorums: a dial in between",
        points: [
          "Keep N copies. Wait for W of them on a write, and ask R of them on a read.",
          "If W + R is more than N, every read overlaps the latest finished write.",
          "N = 3, W = 2, R = 2 is common, and still works with one server down.",
        ],
        alt: "With three replicas, a write reaches A and B, and a read asks B and C. Replica B is in both, so the read sees the new value.",
        diagram: {
          type: "boxes",
          height: 190,
          boxes: [
            box("w", "Write\nW = 2", 60, 95, "client", { width: 76 }),
            box("a", "A: new", 180, 30, "database"),
            box("b", "B: new", 180, 95, "database"),
            box("c", "C: old", 180, 160, "database", { off: true }),
            box("r", "Read\nR = 2", 300, 95, "client", { width: 76 }),
          ],
          arrows: [
            arrow("w", "a"),
            arrow("w", "b"),
            arrow("r", "b"),
            arrow("r", "c"),
          ],
        },
      },
    ],
    interview: [
      "Decide per feature, not for the whole system. Booking and browsing can differ.",
      "Say what the user sees when the data is slightly old.",
      "\"Eventually consistent\" means the copies agree once writes stop and changes arrive.",
    ],
    study: [
      {
        title: "CAP twelve years later",
        source: "Eric Brewer, InfoQ",
        url: "https://www.infoq.com/articles/cap-twelve-years-later-how-the-rules-have-changed/",
      },
      {
        title: "Please stop calling databases CP or AP",
        source: "Martin Kleppmann",
        url: "https://martin.kleppmann.com/2015/05/11/please-stop-calling-databases-cp-or-ap.html",
      },
      {
        title: "Consistency models",
        source: "Jepsen",
        url: "https://jepsen.io/consistency",
      },
    ],
    practice: ["design-ticket-booking", "design-ride-sharing"],
  },
];
