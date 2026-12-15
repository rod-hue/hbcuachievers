# python3 supabase/make_email_templates.py > supabase/email_templates.json
# Branded Supabase Auth emails (black / cream / burgundy / gold). Pushed as auth config via the Management API.
import json


def wrap(kicker, title, body, button, note):
    return f"""<!doctype html><html><body style="margin:0;padding:0;background:#0a0809">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0809;padding:36px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#120e10;border:1px solid #3a2a22;border-radius:18px">
<tr><td style="padding:34px 38px 8px;font-family:Georgia,'Times New Roman',serif;color:#e9cf95;font-size:20px;letter-spacing:.5px">HBCU Achievers</td></tr>
<tr><td style="padding:0 38px"><div style="height:2px;width:56px;background:#c9a35a"></div></td></tr>
<tr><td style="padding:26px 38px 0;font-family:Helvetica,Arial,sans-serif;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#c9a35a">{kicker}</td></tr>
<tr><td style="padding:10px 38px 0;font-family:Georgia,'Times New Roman',serif;font-size:30px;line-height:1.2;color:#fff8ea">{title}</td></tr>
<tr><td style="padding:16px 38px 0;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#d8cdbd">{body}</td></tr>
<tr><td style="padding:28px 38px 0"><a href="{{{{ .ConfirmationURL }}}}" style="display:inline-block;background:#c9a35a;color:#0a0809;font-family:Helvetica,Arial,sans-serif;font-weight:bold;font-size:15px;text-decoration:none;padding:15px 28px;border-radius:999px">{button}</a></td></tr>
<tr><td style="padding:24px 38px 0;font-family:Helvetica,Arial,sans-serif;font-size:13px;line-height:1.6;color:#9c8f80">{note}<br>If the button doesn't work, paste this link into your browser:<br><a href="{{{{ .ConfirmationURL }}}}" style="color:#e9cf95;word-break:break-all">{{{{ .ConfirmationURL }}}}</a></td></tr>
<tr><td style="padding:30px 38px 34px"><div style="border-top:1px solid #2b211c;padding-top:18px;font-family:Helvetica,Arial,sans-serif;font-size:12px;line-height:1.6;color:#7d7064">HBCU Achievers · The Who's Who of the HBCU family<br>Presented by Vote Influencers</div></td></tr>
</table></td></tr></table></body></html>"""

cfg = {
  "mailer_subjects_confirmation": "Confirm your HBCU Achievers account",
  "mailer_templates_confirmation_content": wrap("Welcome to the family", "Confirm your email.",
      "You're one step from your HBCU Achievers profile. Confirm this email address to finish creating your account.",
      "Confirm my email", "If you didn't sign up, you can ignore this email."),
  "mailer_subjects_magic_link": "Your HBCU Achievers sign-in link",
  "mailer_templates_magic_link_content": wrap("Sign in", "Your sign-in link.",
      "Tap the button below to sign in to HBCU Achievers. The link works once and expires soon.",
      "Sign in", "If you didn't ask to sign in, you can ignore this email."),
  "mailer_subjects_recovery": "Reset your HBCU Achievers password",
  "mailer_templates_recovery_content": wrap("Password reset", "Choose a new password.",
      "We got a request to reset the password on your HBCU Achievers account. Use the button below to set a new one.",
      "Reset my password", "If you didn't ask for this, your password stays the same and you can ignore this email."),
  "mailer_subjects_invite": "You're invited to HBCU Achievers",
  "mailer_templates_invite_content": wrap("You're invited", "Claim your place in the Who's Who.",
      "The HBCU Achievers team invited you to join and build your profile. Accept the invite to set up your account.",
      "Accept the invite", "If you weren't expecting this, you can ignore this email."),
  "mailer_subjects_email_change": "Confirm your new email for HBCU Achievers",
  "mailer_templates_email_change_content": wrap("Email change", "Confirm your new email.",
      "Confirm this address to make it the new email on your HBCU Achievers account.",
      "Confirm new email", "If you didn't request this change, contact the HBCU Achievers team."),
}
print(json.dumps(cfg, indent=1))
