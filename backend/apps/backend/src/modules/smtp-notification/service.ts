import fs from "node:fs/promises"
import path from "node:path"
import nodemailer, { type Transporter } from "nodemailer"
import { AbstractNotificationProviderService, MedusaError } from "@medusajs/framework/utils"
import type { Logger, ProviderSendNotificationDTO, ProviderSendNotificationResultsDTO } from "@medusajs/framework/types"
import { renderOrderConfirmation, type OrderEmailData } from "../../lib/email/order-confirmation"

export type SmtpNotificationOptions = {
  /** Người gửi, vd: "Alpha Coffee <don-hang@alphacoffee.vn>" */
  from?: string
  /** smtp(s)://user:pass@host:port — để trống thì lưu email thành file trong outboxDir (dev). */
  smtpUrl?: string
  outboxDir?: string
  storefrontUrl?: string
  supportPhone?: string
  supportEmail?: string
  bankInfo?: string
}

/**
 * Gửi email qua SMTP (Gmail, Brevo, Resend, Zoho, Amazon SES...). Khi chưa cấu hình SMTP,
 * email được lưu thành file HTML để xem trước - không gửi đi đâu.
 */
export default class SmtpNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "smtp"

  protected logger_: Logger
  protected options_: SmtpNotificationOptions
  private transporter_?: Transporter

  constructor(container: { logger: Logger }, options: SmtpNotificationOptions) {
    super()
    this.logger_ = container.logger
    this.options_ = options
  }

  private render(n: ProviderSendNotificationDTO) {
    if (n.content?.html || n.content?.text) {
      return { subject: n.content.subject ?? "Alpha Coffee", html: n.content.html, text: n.content.text }
    }
    if (n.template === "order-confirmation" && n.data?.order) {
      return renderOrderConfirmation(n.data.order as OrderEmailData, {
        storefrontUrl: this.options_.storefrontUrl ?? "http://localhost:3000",
        supportPhone: this.options_.supportPhone,
        supportEmail: this.options_.supportEmail,
        bankInfo: this.options_.bankInfo,
      })
    }
    throw new MedusaError(MedusaError.Types.INVALID_DATA, `Không có mẫu email cho template "${n.template}".`)
  }

  async send(n: ProviderSendNotificationDTO): Promise<ProviderSendNotificationResultsDTO> {
    const mail = this.render(n)
    const from = n.from || this.options_.from || "Alpha Coffee <no-reply@localhost>"

    if (this.options_.smtpUrl) {
      this.transporter_ ??= nodemailer.createTransport(this.options_.smtpUrl)
      const info = await this.transporter_.sendMail({ from, to: n.to, subject: mail.subject, html: mail.html, text: mail.text })
      this.logger_.info(`[email] Đã gửi "${mail.subject}" tới ${n.to}`)
      return { id: info.messageId }
    }

    // Dev: chưa có SMTP -> lưu file để xem trước.
    const dir = path.resolve(this.options_.outboxDir || ".emails")
    await fs.mkdir(dir, { recursive: true })
    const safe = (s: string) => s.replace(/[^0-9A-Za-z._-]+/g, "_").slice(0, 60)
    const base = `${Date.now()}-${safe(n.template)}-${safe(n.to)}`
    const header = `<!-- From: ${from}\n     To: ${n.to}\n     Subject: ${mail.subject} -->\n`
    await fs.writeFile(path.join(dir, `${base}.html`), header + (mail.html ?? `<pre>${mail.text ?? ""}</pre>`), "utf8")
    if (mail.text) {
      await fs.writeFile(path.join(dir, `${base}.txt`), `To: ${n.to}\nSubject: ${mail.subject}\n\n${mail.text}`, "utf8")
    }
    this.logger_.info(`[email] Chưa cấu hình SMTP_URL - đã lưu "${mail.subject}" vào ${path.join(dir, `${base}.html`)}`)
    return { id: base }
  }
}
