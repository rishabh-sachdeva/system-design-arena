import { arrow, box, type Topic } from "./types.ts";

export const trafficTopics: Topic[] = [
  {
    slug: "load-balancing",
    title: "Load balancing",
    group: "Handling traffic",
    summary:
      "Spread requests across several servers, so none is overloaded and one can fail.",
    sections: [
      {
        title: "One address, many servers",
        points: [
          "Clients talk to the load balancer. It passes each request to a server.",
          "Need more capacity? Add a server behind it.",
          "This is easiest when servers are stateless: keep logins and sessions in a shared store, so any server can answer.",
        ],
        alt: "A client sends requests to a load balancer, which passes them to one of three servers.",
        diagram: {
          type: "boxes",
          height: 180,
          boxes: [
            box("c", "Client", 50, 90, "client"),
            box("lb", "Load\nbalancer", 180, 90, "load-balancer"),
            box("a", "Server A", 310, 30),
            box("b", "Server B", 310, 90),
            box("d", "Server C", 310, 150),
          ],
          arrows: [
            arrow("c", "lb"),
            arrow("lb", "a"),
            arrow("lb", "b"),
            arrow("lb", "d"),
          ],
        },
      },
      {
        title: "Choosing a server",
        points: [
          "Round robin: take turns. Good when requests cost about the same.",
          "Least connections: pick the least busy server. Good when some requests take much longer.",
          "Hashing: the same user or key goes to the same server. Good for local caches.",
        ],
        alt: "With least connections, the load balancer picks server B, which has 3 open requests, over servers with 12 and 9.",
        diagram: {
          type: "boxes",
          height: 200,
          boxes: [
            box("lb", "Load balancer", 75, 100, "load-balancer", { width: 110 }),
            box("a", "Server A\n12 open", 300, 32, "service", { width: 96 }),
            box("b", "Server B\n3 open", 300, 100, "service", { width: 96 }),
            box("d", "Server C\n9 open", 300, 168, "service", { width: 96 }),
          ],
          arrows: [arrow("lb", "b", "next request")],
        },
      },
      {
        title: "When something fails",
        points: [
          "The load balancer checks each server every few seconds, and stops using one that keeps failing.",
          "The load balancer can fail too. Run at least two, with a standby ready to take over.",
        ],
        alt: "An active load balancer with a standby. Server B has failed its health checks, so requests go only to servers A and C.",
        diagram: {
          type: "boxes",
          height: 190,
          boxes: [
            box("lb", "Active\nload balancer", 75, 50, "load-balancer", {
              width: 110,
            }),
            box("s", "Standby\nload balancer", 75, 150, "load-balancer", {
              width: 110,
              off: true,
            }),
            box("a", "Server A", 300, 30),
            box("b", "Server B\nfailed", 300, 95, "service", { off: true }),
            box("d", "Server C", 300, 160),
          ],
          arrows: [
            arrow("lb", "a"),
            arrow("lb", "d"),
            arrow("lb", "s", "takes over", true),
          ],
        },
      },
      {
        title: "Layer 4 or layer 7",
        points: [
          "Layer 4 sees only addresses and ports. It is simple and very fast.",
          "Layer 7 reads the HTTP request, so it can route by path, and handle HTTPS in one place.",
        ],
        alt: "A layer 7 load balancer sends /api requests to API servers and /images requests to image servers.",
        diagram: {
          type: "boxes",
          height: 150,
          boxes: [
            box("lb", "Layer 7\nload balancer", 70, 75, "load-balancer", {
              width: 110,
            }),
            box("a", "API servers", 300, 30, "service", { width: 100 }),
            box("i", "Image servers", 300, 120, "service", { width: 100 }),
          ],
          arrows: [arrow("lb", "a", "/api"), arrow("lb", "i", "/images")],
        },
      },
    ],
    interview: [
      "Say how you pick a server, and why it suits your traffic.",
      "Mention health checks, and a second load balancer.",
      "Say where session data lives if servers are stateless.",
    ],
    study: [
      {
        title: "What is load balancing?",
        source: "AWS",
        url: "https://aws.amazon.com/what-is/load-balancing/",
      },
      {
        title: "Load balancing at the frontend",
        source: "Google SRE book",
        url: "https://sre.google/sre-book/load-balancing-frontend/",
      },
      {
        title: "Load balancing in the datacenter",
        source: "Google SRE book",
        url: "https://sre.google/sre-book/load-balancing-datacenter/",
      },
    ],
    practice: ["design-url-shortener", "design-realtime-chat"],
  },
  {
    slug: "caching",
    title: "Caching",
    group: "Handling traffic",
    summary:
      "Keep a copy of popular data somewhere fast, so most reads never reach the database.",
    sections: [
      {
        title: "Cache-aside, the usual pattern",
        points: [
          "Look in the cache first. If the data is there (a hit), return it.",
          "If not (a miss), read the database, then store a copy for next time.",
          "It works best when reads far outnumber writes, and a few items get most of the reads.",
        ],
        alt: "The service reads the cache first. On a miss it reads the database, then saves a copy in the cache.",
        diagram: {
          type: "boxes",
          height: 170,
          boxes: [
            box("s", "Service", 60, 85),
            box("c", "Cache", 300, 30, "cache"),
            box("d", "Database", 300, 140, "database"),
          ],
          arrows: [
            arrow("s", "c", "1. read, 3. save"),
            arrow("s", "d", "2. on a miss"),
          ],
        },
      },
      {
        title: "Keeping it fresh",
        points: [
          "Give every entry an expiry time (TTL). Short means fresher data, long means fewer database reads.",
          "When data changes, update the database, then delete the cached copy. The next read loads the new value.",
          "Readers can still see old data for a moment. Decide whether that is fine.",
        ],
        alt: "To change data, the service first updates the database, then deletes the cached copy.",
        diagram: {
          type: "boxes",
          height: 170,
          boxes: [
            box("s", "Service", 60, 85),
            box("d", "Database", 300, 30, "database"),
            box("c", "Cache", 300, 140, "cache"),
          ],
          arrows: [
            arrow("s", "d", "1. update"),
            arrow("s", "c", "2. delete copy"),
          ],
        },
      },
      {
        title: "When a popular entry expires",
        points: [
          "Many requests miss at once and all hit the database. This is a cache stampede.",
          "Let one request refill the entry while the others wait or use the old value.",
          "Add a little randomness to expiry times, so entries do not all expire together.",
        ],
        alt: "Three requests miss the cache at once. One goes to the database to refill it while the other two wait.",
        diagram: {
          type: "boxes",
          height: 180,
          boxes: [
            box("a", "Request 1", 50, 30, "client"),
            box("b", "Request 2", 50, 90, "client"),
            box("e", "Request 3", 50, 150, "client"),
            box("c", "Cache\nexpired", 180, 90, "cache"),
            box("d", "Database", 310, 90, "database"),
          ],
          arrows: [
            arrow("a", "c"),
            arrow("b", "c", "wait", true),
            arrow("e", "c", "wait", true),
            arrow("c", "d", "one"),
          ],
        },
      },
      {
        title: "When the cache is full",
        points: [
          "It removes something to make room. LRU removes what was used longest ago, and is a sensible default.",
          "LFU removes what is used least often. It suits a steady set of favorites.",
        ],
        alt: "An LRU cache holding A, B and C. A was used longest ago, so it is removed to make room for D.",
        diagram: {
          type: "boxes",
          height: 130,
          boxes: [
            box("d", "D\nnew", 45, 50, "cache", { width: 60, plain: true }),
            box("c", "C\njust now", 135, 50, "cache", { width: 70, plain: true }),
            box("b", "B\n1 min ago", 222, 50, "cache", { width: 70, plain: true }),
            box("a", "A\n1 hour ago", 311, 50, "cache", {
              width: 76,
              off: true,
              plain: true,
            }),
          ],
          arrows: [],
          notes: [{ text: "A was used longest ago, so it goes", x: 180, y: 105 }],
        },
      },
    ],
    interview: [
      "Say what you cache, for how long, and what happens when it changes.",
      "Estimate the hit rate. At 90%, the database sees a tenth of the reads.",
      "Explain what happens if the cache goes down.",
    ],
    study: [
      {
        title: "Caching challenges and strategies",
        source: "Amazon Builders' Library",
        url: "https://aws.amazon.com/builders-library/caching-challenges-and-strategies/",
      },
      {
        title: "Cache-aside pattern",
        source: "Microsoft",
        url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside",
      },
      {
        title: "Key eviction",
        source: "Redis",
        url: "https://redis.io/docs/latest/develop/reference/eviction/",
      },
    ],
    practice: ["design-url-shortener", "design-news-feed"],
  },
  {
    slug: "cdn",
    title: "Content delivery networks (CDN)",
    group: "Handling traffic",
    summary:
      "Store copies of files in many cities, so people download them from nearby.",
    sections: [
      {
        title: "Serve from nearby",
        points: [
          "Distance adds delay. A round trip across an ocean often takes 100 ms or more.",
          "A CDN answers from an edge server close to the user.",
          "Your own servers (the origin) handle far less traffic.",
        ],
        alt: "Users in Tokyo and Paris each download from a nearby edge server. The edges fetch from the origin only when needed.",
        diagram: {
          type: "boxes",
          height: 160,
          boxes: [
            box("u", "User\nTokyo", 50, 35, "client"),
            box("v", "User\nParis", 50, 125, "client"),
            box("e", "Edge\nTokyo", 180, 35, "cdn"),
            box("f", "Edge\nParis", 180, 125, "cdn"),
            box("o", "Origin", 310, 80, "object-storage"),
          ],
          arrows: [
            arrow("u", "e", "fast"),
            arrow("v", "f", "fast"),
            arrow("e", "o", undefined, true),
            arrow("f", "o", undefined, true),
          ],
        },
      },
      {
        title: "Filling the edge",
        points: [
          "Pull: the edge fetches a file the first time someone asks, then keeps it. Simple, and the usual choice.",
          "Push: you upload files ahead of time. Useful for big launches and large videos.",
        ],
        alt: "On the first request the edge fetches the file from the origin and keeps a copy for later requests.",
        diagram: {
          type: "boxes",
          height: 150,
          boxes: [
            box("a", "First user", 55, 30, "client", { width: 90 }),
            box("b", "Later users", 55, 120, "client", { width: 90 }),
            box("e", "Edge\nkeeps a copy", 185, 75, "cdn", { width: 90 }),
            box("o", "Origin", 312, 75, "object-storage"),
          ],
          arrows: [
            arrow("a", "e"),
            arrow("b", "e"),
            arrow("e", "o", "once"),
          ],
        },
      },
      {
        title: "Updating a file",
        points: [
          "Edges keep serving the old copy until it expires.",
          "Put a version in the file name. A new name is a new file, so everyone gets it at once.",
          "Do not let a CDN store private pages meant for one person.",
        ],
        alt: "An old page links to app.v1.js. The new page links to app.v2.js, which the edge treats as a new file.",
        diagram: {
          type: "boxes",
          height: 140,
          boxes: [
            box("p", "Old page", 70, 30, "client"),
            box("q", "New page", 70, 110, "client"),
            box("x", "app.v1.js", 285, 30, "cdn", { width: 100, off: true }),
            box("y", "app.v2.js", 285, 110, "cdn", { width: 100 }),
          ],
          arrows: [
            arrow("p", "x", "links to", true),
            arrow("q", "y", "links to"),
          ],
        },
      },
    ],
    interview: [
      "Use a CDN for images, video, scripts and other files that are the same for everyone.",
      "Say how long files are kept, and how you replace them.",
      "For video, the CDN usually carries most of the traffic, so mention its cost.",
    ],
    study: [
      {
        title: "What is a CDN?",
        source: "AWS",
        url: "https://aws.amazon.com/what-is/cdn/",
      },
      {
        title: "HTTP caching",
        source: "MDN",
        url: "https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching",
      },
    ],
    practice: ["design-video-streaming", "design-news-feed"],
  },
  {
    slug: "rate-limiting",
    title: "Rate limiting",
    group: "Handling traffic",
    summary:
      "Cap how many requests each user can make, so one person cannot slow everyone down.",
    sections: [
      {
        title: "Token bucket",
        points: [
          "Each user has a bucket that refills at a steady rate, up to a maximum.",
          "Every request takes one token. No tokens means the request is refused.",
          "Short bursts are fine, but the long-run rate stays capped.",
        ],
        alt: "Tokens refill a bucket at 5 per second, up to 10. Requests that get a token are allowed, others receive error 429.",
        diagram: {
          type: "boxes",
          height: 190,
          boxes: [
            box("r", "Request", 50, 110, "client"),
            box("t", "Refill\n5 per second", 180, 32, "worker", { width: 96 }),
            box("b", "Bucket\nholds 10", 180, 110, "queue", { width: 88 }),
            box("o", "Allowed", 312, 75),
            box("n", "Refused\nerror 429", 312, 150, "cache", { plain: true }),
          ],
          arrows: [
            arrow("t", "b"),
            arrow("r", "b"),
            arrow("b", "o"),
            arrow("b", "n", "empty", true),
          ],
        },
      },
      {
        title: "Counting in windows",
        points: [
          "Fixed window: count requests per minute. Simple, but a burst across the boundary can let through twice the limit.",
          "Sliding window: count over the last 60 seconds instead. It fixes the boundary problem, and costs a little more memory.",
        ],
        alt: "With a limit of 100 per minute, 100 requests at 0:59 and 100 more at 1:01 are both allowed, so 200 pass in 2 seconds.",
        diagram: {
          type: "boxes",
          height: 140,
          boxes: [
            box("a", "Minute 1\n100 at 0:59", 95, 45, "service", { width: 150 }),
            box("b", "Minute 2\n100 at 1:01", 265, 45, "service", { width: 150 }),
          ],
          arrows: [],
          notes: [
            { text: "Limit: 100 per minute", x: 180, y: 95 },
            { text: "Fixed windows let 200 through in 2 seconds", x: 180, y: 115 },
          ],
        },
      },
      {
        title: "Many servers, one count",
        points: [
          "If each server counts alone, a user gets the limit once per server.",
          "Keep counts in a fast shared store such as Redis, and update them in one atomic step.",
          "Decide what happens if that store is down: allow everything, or refuse everything.",
        ],
        alt: "Two API gateways add to the same counter for user 42 in Redis.",
        diagram: {
          type: "boxes",
          height: 180,
          boxes: [
            box("a", "Gateway 1", 60, 35, "api-gateway"),
            box("b", "Gateway 2", 60, 145, "api-gateway"),
            box("r", "Redis\nuser 42: 7", 290, 90, "cache", { width: 100 }),
          ],
          arrows: [
            arrow("a", "r", "add 1"),
            arrow("b", "r", "add 1"),
          ],
        },
      },
    ],
    interview: [
      "Say who you limit: a user, an API key or a network address.",
      "Return status 429 with a Retry-After header, so clients know when to try again.",
      "Put the check early, at the gateway, before any expensive work.",
    ],
    study: [
      {
        title: "Scaling your API with rate limiters",
        source: "Stripe",
        url: "https://stripe.com/blog/rate-limiters",
      },
      {
        title: "Rate limiting pattern",
        source: "Microsoft",
        url: "https://learn.microsoft.com/en-us/azure/architecture/patterns/rate-limiting-pattern",
      },
    ],
    practice: ["design-rate-limiter", "design-web-crawler"],
  },
  {
    slug: "message-queues",
    title: "Message queues",
    group: "Handling traffic",
    summary:
      "Put slow work in a line to be done later, so people do not have to wait for it.",
    sections: [
      {
        title: "Do it later",
        points: [
          "The service adds a message and replies right away. A worker picks it up when it can.",
          "A sudden spike makes the queue longer instead of knocking over your servers.",
          "Good for emails, image resizing and anything else that can finish later.",
        ],
        alt: "A service adds messages to a queue, and two workers take messages from it.",
        diagram: {
          type: "boxes",
          height: 150,
          boxes: [
            box("s", "Service", 50, 75),
            box("q", "Queue", 180, 75, "queue"),
            box("a", "Worker 1", 310, 30, "worker"),
            box("b", "Worker 2", 310, 120, "worker"),
          ],
          arrows: [arrow("s", "q", "add"), arrow("q", "a"), arrow("q", "b")],
        },
      },
      {
        title: "One reader or many",
        points: [
          "Queue: each message is handled by one worker. Use it to share out jobs.",
          "Publish and subscribe: every subscriber gets its own copy. Use it to announce that something happened.",
        ],
        alt: "An order placed event is delivered to the email, inventory and analytics services, each with its own copy.",
        diagram: {
          type: "boxes",
          height: 180,
          boxes: [
            box("s", "Orders", 50, 90),
            box("t", "Topic\norder placed", 180, 90, "queue", { width: 90 }),
            box("a", "Email", 312, 30),
            box("b", "Inventory", 312, 90),
            box("d", "Analytics", 312, 150),
          ],
          arrows: [
            arrow("s", "t"),
            arrow("t", "a"),
            arrow("t", "b"),
            arrow("t", "d"),
          ],
        },
      },
      {
        title: "When a worker crashes",
        points: [
          "A worker confirms a message only once it is done. If it crashes first, the message is delivered again.",
          "So the same message can arrive twice. Make the work safe to repeat, for example by remembering finished message IDs.",
          "After several failures, move the message to a dead-letter queue for someone to look at.",
        ],
        alt: "A worker takes a message from the queue and confirms it when done. Messages that keep failing go to a dead-letter queue.",
        diagram: {
          type: "boxes",
          height: 170,
          boxes: [
            box("q", "Queue", 65, 35, "queue"),
            box("w", "Worker", 295, 35, "worker"),
            box("d", "Dead-letter\nqueue", 65, 130, "queue", { width: 100 }),
          ],
          arrows: [
            arrow("q", "w", "deliver, retry"),
            arrow("q", "d", "after 5 tries", true),
          ],
        },
      },
    ],
    interview: [
      "Say what can happen later, and what the user must see right away.",
      "Mention that messages can arrive twice, and how you handle it.",
      "Watch the queue length. If it keeps growing, add workers.",
    ],
    study: [
      {
        title: "What is a message queue?",
        source: "AWS",
        url: "https://aws.amazon.com/message-queue/",
      },
      {
        title: "RabbitMQ tutorials",
        source: "RabbitMQ",
        url: "https://www.rabbitmq.com/tutorials",
      },
      {
        title: "Kafka documentation",
        source: "Apache Kafka",
        url: "https://kafka.apache.org/documentation/",
      },
    ],
    practice: ["design-news-feed", "design-web-crawler"],
  },
];
