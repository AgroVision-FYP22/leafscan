import os
from dotenv import load_dotenv
from fastapi import BackgroundTasks
from fastapi_mail import FastMail, MessageSchema, ConnectionConfig, MessageType
from jinja2 import Environment, FileSystemLoader

load_dotenv()

conf = ConnectionConfig(
    MAIL_USERNAME=os.getenv("MAIL_USERNAME"),
    MAIL_PASSWORD=os.getenv("MAIL_PASSWORD"),
    MAIL_FROM=os.getenv("MAIL_FROM"),
    MAIL_PORT=int(os.getenv("MAIL_PORT")),
    MAIL_SERVER=os.getenv("MAIL_SERVER"),
    MAIL_STARTTLS=True,
    MAIL_SSL_TLS=False,
    USE_CREDENTIALS=True,
)

async def send_email(message: MessageSchema, background_tasks: BackgroundTasks):
    try:
        fm = FastMail(conf)
        background_tasks.add_task(fm.send_message, message)
        return {"status": "Email sent successfully"}
    except Exception as e:
        raise RuntimeError(f"Failed to send email: {str(e)}")

def create_html_content(template_name: str, context: dict) -> str:
    env = Environment(loader=FileSystemLoader("templates"))
    files = env.list_templates()

    if not files:
        raise FileNotFoundError("No templates found in the 'templates' directory.")

    template = env.get_template(template_name)
    return template.render(context)