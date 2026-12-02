import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { BASE_API, authH } from "../../utils/api";

// Node รุ่นใหม่มี localStorage ของตัวเองที่ใช้ไม่ได้ถ้าไม่ตั้งไฟล์เก็บ → ทับด้วยตัวจำลองในหน่วยความจำ
// (แบบเดียวกับ Login.test.js) — กระทบเฉพาะเทสต์ ไม่ใช่โค้ดจริงที่รันในเบราว์เซอร์
const store = new Map();
vi.stubGlobal("localStorage", {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
  clear: () => store.clear(),
});

describe("utils/api", () => {
  beforeEach(() => localStorage.clear());
  afterAll(() => vi.unstubAllGlobals());

  it("BASE_API เป็น string (ว่างได้ → ใช้ Vite proxy)", () => {
    expect(typeof BASE_API).toBe("string");
  });

  it("authH: มี token → ส่ง Bearer token", () => {
    localStorage.setItem("token", "abc");
    expect(authH()).toEqual({ Authorization: "Bearer abc" });
  });

  it("authH: ไม่มี token → ไม่ส่ง header (ไม่ใช่ 'Bearer null')", () => {
    expect(authH()).toEqual({});
  });
});
