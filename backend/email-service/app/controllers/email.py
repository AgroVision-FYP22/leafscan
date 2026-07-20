from fastapi import BackgroundTasks
from fastapi_mail import MessageSchema, MessageType
from app.schema.emails import CommentEmailSchema, PredictionEmailSchema
from app.utils.sendmail import send_email, create_html_content
from app.service.auth import get_user_details


async def send_comment_email(data: CommentEmailSchema, background_tasks: BackgroundTasks):
    try:
        email, name = await get_user_details(data.user_id)
    except Exception as e:
        return {"message": "failed to fetch user details", "data":None, "errors": str(e)}
    html_content = create_html_content("comment-update.html", {
        "user_name": name,
        "post_title": data.post_title,
        "comment": data.comment,
        "link": data.link
    })
    message = MessageSchema(
        subject="New Comment on Your Post 🌱",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html,
        headers={
            "Reply-To": "no-reply@leafscan.com",
            "Auto-Submitted": "auto-generated",
            "X-Auto-Response-Suppress": "All"
        }
    )

    try:
        await send_email(message, background_tasks)
        return {"message": "Email sent successfully", "data": None, "errors": None}
    except Exception as e:
        return {"message": "Failed to send email", "data": None, "errors": str(e)}
    

async def send_prediction_email(data: PredictionEmailSchema, background_tasks: BackgroundTasks):
    try:
        email, name = await get_user_details(data.user_id)
    except Exception as e:
        return {"message": "failed to fetch user details", "data":None, "errors": str(e)}
    
    plant_name = data.diseaseData.plant_name
    disease = data.diseaseData.disease_name
    causes = data.diseaseData.causes
    symptoms = data.diseaseData.symptoms
    spread_mechanisms = data.diseaseData.spread_mechanisms
    description = data.diseaseData.description
    care_advices = data.diseaseData.care_advices

    confidence = data.diseaseData.confidence
    image_url = data.image_url

    html_content = create_html_content("prediction-update.html", {
        "user_name": name,
        "disease": disease,
        "confidence": confidence,
        "image_url": image_url,
        "plant_name": plant_name,
        "causes": causes,
        "symptoms": symptoms,
        "spread_mechanisms": spread_mechanisms,
        "description": description,
        "care_advices": care_advices
    })

    message = MessageSchema(
        subject="Your Plant Disease Diagnosis is Ready 🌿",
        recipients=[email],
        body=html_content,
        subtype=MessageType.html,
        headers={
            "Reply-To": "no-reply@leafscan.com",
            "Auto-Submitted": "auto-generated",
            "X-Auto-Response-Suppress": "All"
        }
    )

    try:
        await send_email(message, background_tasks)
        return {"message": "Email sent successfully", "data": None, "errors": None}
    except Exception as e:
        return {"message": "Failed to send email", "data": None, "errors": str(e)}