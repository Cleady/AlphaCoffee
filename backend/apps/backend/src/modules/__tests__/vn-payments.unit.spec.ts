import { describe, expect, it } from "@jest/globals"
import crypto from "node:crypto"
import { sessionIdFromRef, toGatewayRef, vnDateTime, vndInteger } from "../../lib/gateway-ref"
import {
  buildPaymentUrl,
  buildQueryDr,
  hmacSha512,
  phpUrlencode,
  signData,
  verifyQueryDrResponse,
  verifyReturnParams,
} from "../vnpay/lib"
import { buildCreateRequest, buildQueryRequest, buildRefundRequest, statusFromResultCode } from "../momo/lib"

const SESSION = "payses_01M822SVFJTABGA03TA09T4NVR"

describe("gateway-ref", () => {
  it("mã giao dịch chỉ gồm chữ/số và suy ngược được payment session", () => {
    const ref = toGatewayRef(SESSION, 1764000000000)
    expect(ref).toMatch(/^[0-9A-Za-z]+$/)
    expect(sessionIdFromRef(ref)).toBe(SESSION)
  })

  it("từ chối mã không đúng định dạng", () => {
    expect(sessionIdFromRef("abc")).toBeNull()
    expect(sessionIdFromRef("x123")).toBeNull()
    expect(sessionIdFromRef("01M822SVFJx123")).toBeNull()
  })

  it("ngày giờ theo GMT+7", () => {
    expect(vnDateTime(new Date("2026-11-22T17:30:05Z"))).toBe("20261123003005")
  })

  it("số tiền VND là số nguyên dương", () => {
    expect(vndInteger(352000)).toBe(352000)
    expect(vndInteger({ numeric: 185000 })).toBe(185000)
    expect(() => vndInteger(0)).toThrow()
  })
})

describe("VNPAY", () => {
  const secret = "TESTSECRETKEY1234567890ABCDEFGHI"
  const base = {
    tmnCode: "DEMOV210",
    hashSecret: secret,
    payUrl: "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html",
    amount: 352000,
    txnRef: toGatewayRef(SESSION, 1764000000000),
    orderInfo: "Thanh toan don hang Alpha Coffee",
    returnUrl: "http://localhost:3000/thanh-toan/ket-qua",
    ipAddr: "127.0.0.1",
    createDate: "20261123003005",
    expireDate: "20261123004505",
  }

  it("mã hoá giống urlencode() của PHP", () => {
    expect(phpUrlencode("Thanh toan don hang :5")).toBe("Thanh+toan+don+hang+%3A5")
    expect(phpUrlencode("https://a.vn/x?y=1")).toBe("https%3A%2F%2Fa.vn%2Fx%3Fy%3D1")
    expect(phpUrlencode("(a)*!~'")).toBe("%28a%29%2A%21%7E%27")
  })

  it("chuỗi ký sắp xếp tăng dần theo tên tham số và bỏ vnp_SecureHash", () => {
    expect(signData({ vnp_TxnRef: "5", vnp_Amount: "100", vnp_SecureHash: "zz", other: "x" })).toBe("vnp_Amount=100&vnp_TxnRef=5")
  })

  it("URL thanh toán: số tiền x100, chữ ký HMAC-SHA512 kiểm lại được", () => {
    const url = new URL(buildPaymentUrl(base))
    const q = Object.fromEntries(url.searchParams)
    expect(q.vnp_Amount).toBe("35200000")
    expect(q.vnp_Version).toBe("2.1.0")
    expect(q.vnp_SecureHash).toHaveLength(128)
    expect(verifyReturnParams(q, secret)).toBe(true)
  })

  it("phát hiện tham số bị sửa hoặc sai khoá", () => {
    const q = Object.fromEntries(new URL(buildPaymentUrl(base)).searchParams)
    expect(verifyReturnParams({ ...q, vnp_Amount: "100" }, secret)).toBe(false)
    expect(verifyReturnParams(q, "WRONGSECRET")).toBe(false)
    expect(verifyReturnParams({ ...q, vnp_SecureHash: undefined }, secret)).toBe(false)
  })

  it("querydr ký theo đúng thứ tự trường trong tài liệu", () => {
    const req = buildQueryDr(
      { vnp_RequestId: "r1", vnp_TmnCode: "DEMOV210", vnp_TxnRef: "t1", vnp_OrderInfo: "q", vnp_TransactionDate: "20261123003005", vnp_CreateDate: "20261123003105", vnp_IpAddr: "127.0.0.1" },
      secret
    )
    expect(req.vnp_SecureHash).toBe(hmacSha512(secret, "r1|2.1.0|querydr|DEMOV210|t1|20261123003005|20261123003105|127.0.0.1|q"))
  })

  it("kiểm checksum phản hồi querydr (trường trống tính là chuỗi rỗng)", () => {
    const r: Record<string, unknown> = {
      vnp_ResponseId: "id1", vnp_Command: "querydr", vnp_ResponseCode: "00", vnp_Message: "QueryDR Success",
      vnp_TmnCode: "DEMOV210", vnp_TxnRef: "t1", vnp_Amount: "35200000", vnp_BankCode: "NCB", vnp_PayDate: "20261123003500",
      vnp_TransactionNo: "14226112", vnp_TransactionType: "01", vnp_TransactionStatus: "00", vnp_OrderInfo: "q",
    }
    r.vnp_SecureHash = hmacSha512(secret, "id1|querydr|00|QueryDR Success|DEMOV210|t1|35200000|NCB|20261123003500|14226112|01|00|q||")
    expect(verifyQueryDrResponse(r, secret)).toBe(true)
    expect(verifyQueryDrResponse({ ...r, vnp_Amount: "100" }, secret)).toBe(false)
  })
})

describe("MoMo", () => {
  const creds = { partnerCode: "MOMO", accessKey: "F8BBA842ECF85", secretKey: "K951B6PE1waDMi640xX08PD3vg6EkVlz" }

  it("chữ ký tạo giao dịch khớp cách ghép chuỗi trong mã mẫu chính thức của MoMo", () => {
    const i = { requestId: "MOMO1", orderId: "MOMO1", amount: 50000, orderInfo: "pay with MoMo", redirectUrl: "https://momo.vn/return", ipnUrl: "https://callback.url/notify" }
    const body = buildCreateRequest(creds, i)
    // Nguyên văn từ github.com/momo-wallet/payment/nodejs/MoMo.js
    const rawSignature = "accessKey=" + creds.accessKey + "&amount=" + "50000" + "&extraData=" + "" + "&ipnUrl=" + i.ipnUrl + "&orderId=" + i.orderId + "&orderInfo=" + i.orderInfo + "&partnerCode=" + creds.partnerCode + "&redirectUrl=" + i.redirectUrl + "&requestId=" + i.requestId + "&requestType=" + "captureWallet"
    expect(body.signature).toBe(crypto.createHmac("sha256", creds.secretKey).update(rawSignature).digest("hex"))
    expect(body.amount).toBe("50000")
  })

  it("chữ ký truy vấn và hoàn tiền theo SDK Java chính thức", () => {
    const q = buildQueryRequest(creds, "o1", "r1")
    expect(q.signature).toBe(crypto.createHmac("sha256", creds.secretKey).update("accessKey=F8BBA842ECF85&orderId=o1&partnerCode=MOMO&requestId=r1").digest("hex"))
    const rf = buildRefundRequest(creds, { orderId: "o2", requestId: "r2", amount: 1000, transId: 123, description: "d" })
    expect(rf.signature).toBe(crypto.createHmac("sha256", creds.secretKey).update("accessKey=F8BBA842ECF85&amount=1000&description=d&orderId=o2&partnerCode=MOMO&requestId=r2&transId=123").digest("hex"))
  })

  it("ánh xạ resultCode sang trạng thái thanh toán", () => {
    expect(statusFromResultCode(0)).toBe("captured")
    expect(statusFromResultCode(9000)).toBe("authorized")
    expect(statusFromResultCode(1000)).toBe("pending")
    expect(statusFromResultCode(1006)).toBe("error")
  })
})
