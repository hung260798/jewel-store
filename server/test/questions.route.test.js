const assert = require("node:assert");
const http = require("node:http");
const { once } = require("node:events");
const express = require("express");
const Category = require("../src/models/Category.model");
const questionsRoute = require("../src/routes/questions.route");

const createTestApp = () => {
  const app = express();
  app.use(express.json());
  app.use("/questions", questionsRoute);
  return app;
};

const startServer = async (app) => {
  const server = http.createServer(app);
  server.listen(0);
  await once(server, "listening");
  const port = server.address().port;
  return {
    close: async () => {
      server.close();
      await once(server, "close");
    },
    url: `http://127.0.0.1:${port}`,
  };
};

describe("Questions Route - Question 28 (Category with latest products)", function () {
  const originalAggregate = Category.aggregate;
  let capturedPipeline = null;

  beforeEach(function () {
    capturedPipeline = null;
    Category.aggregate = async function (pipeline) {
      capturedPipeline = pipeline;
      return [
        {
          _id: "cat_1",
          name: "Nhẫn Kim Cương",
          products: [
            { _id: "prod_1", name: "Nhẫn Vàng Trắng", createdDate: new Date("2026-01-02") },
            { _id: "prod_2", name: "Nhẫn Cưới", createdDate: new Date("2026-01-01") },
          ],
        },
        {
          _id: "cat_2",
          name: "Dây Chuyền",
          products: [],
        },
      ];
    };
  });

  afterEach(function () {
    Category.aggregate = originalAggregate;
  });

  it("GET /questions/28 with default x=5 returns categories with products and uses limit 5", async function () {
    const app = createTestApp();
    const server = await startServer(app);
    try {
      const res = await fetch(`${server.url}/questions/28`);
      assert.strictEqual(res.status, 200);
      const data = await res.json();

      assert.strictEqual(Array.isArray(data), true);
      assert.strictEqual(data.length, 2);
      assert.strictEqual(data[0].name, "Nhẫn Kim Cương");
      assert.strictEqual(data[0].products.length, 2);

      // Verify aggregation pipeline structure
      assert.ok(capturedPipeline, "Pipeline should be called");
      assert.strictEqual(capturedPipeline.length, 1);
      const lookup = capturedPipeline[0].$lookup;
      assert.strictEqual(lookup.from, "products");
      assert.strictEqual(lookup.as, "products");
      assert.deepStrictEqual(lookup.let, { categoryId: "$_id" });

      const pipeline = lookup.pipeline;
      assert.deepStrictEqual(pipeline[0].$match, {
        $expr: { $eq: ["$categoryId", "$$categoryId"] },
      });
      assert.deepStrictEqual(pipeline[1].$sort, { createdDate: -1, _id: -1 });
      assert.strictEqual(pipeline[2].$limit, 5);
    } finally {
      await server.close();
    }
  });

  it("GET /questions/28?x=3 passes custom limit 3 to pipeline", async function () {
    const app = createTestApp();
    const server = await startServer(app);
    try {
      const res = await fetch(`${server.url}/questions/28?x=3`);
      assert.strictEqual(res.status, 200);

      const lookup = capturedPipeline[0].$lookup;
      const pipeline = lookup.pipeline;
      assert.strictEqual(pipeline[2].$limit, 3);
    } finally {
      await server.close();
    }
  });

  it("GET /questions/categories-latest-products?limit=2 works via alias route", async function () {
    const app = createTestApp();
    const server = await startServer(app);
    try {
      const res = await fetch(`${server.url}/questions/categories-latest-products?limit=2`);
      assert.strictEqual(res.status, 200);

      const lookup = capturedPipeline[0].$lookup;
      const pipeline = lookup.pipeline;
      assert.strictEqual(pipeline[2].$limit, 2);
    } finally {
      await server.close();
    }
  });
});

