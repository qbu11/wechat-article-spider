import { beforeEach, describe, expect, it, vi } from "vitest";

const safeFetchText = vi.fn();

vi.mock("../../packages/runtime/http.js", () => ({
  safeFetchText: (...args: unknown[]) => safeFetchText(...args),
}));

describe("DefaultWechatFetcher", () => {
  beforeEach(() => {
    safeFetchText.mockReset();
    safeFetchText.mockResolvedValue({
      requestedUrl: "https://mp.weixin.qq.com/s/abc",
      finalUrl: "https://mp.weixin.qq.com/s/abc",
      status: 200,
      contentType: "text/html",
      body: "<html></html>",
    });
  });

  it("sends a browser user-agent and zh-CN accept-language", async () => {
    const { DefaultWechatFetcher } = await import("../../packages/runtime/wechat.js");
    const fetcher = new DefaultWechatFetcher();
    await fetcher.fetch("https://mp.weixin.qq.com/s/abc", {});

    expect(safeFetchText).toHaveBeenCalledTimes(1);
    const options = safeFetchText.mock.calls[0]?.[1] as {
      headers?: Record<string, string>;
    };
    expect(options.headers?.["user-agent"]).toMatch(/Mozilla\/5\.0/);
    expect(options.headers?.["user-agent"]).toMatch(/Chrome\//);
    expect(options.headers?.["user-agent"]).not.toMatch(/wechat-agent-kit\//);
    expect(options.headers?.["accept-language"]).toMatch(/zh-CN/);
  });
});
