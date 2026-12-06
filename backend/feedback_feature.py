"""Authenticated suggestion and reply endpoints for the existing PatiKitap backend."""
from fastapi import HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import text

KINDS = {'Öneri', 'Dilek', 'Kullanım deneyimi'}

class FeedbackInput(BaseModel):
    kind: str
    message: str = Field(min_length=10, max_length=1000)

class FeedbackReply(BaseModel):
    status: str = 'answered'
    admin_reply: str = Field(min_length=3, max_length=1000)


def register_feedback_routes(app, DB, USER, ADMIN):
    def public(row):
        r = dict(row._mapping)
        for key in ('created_at', 'updated_at'):
            if r.get(key) is not None:
                r[key] = r[key].isoformat()
        if r.get('user_id') is not None:
            r['user_id'] = str(r['user_id'])
        return r

    @app.post('/api/me/feedback', status_code=201)
    def create_feedback(data: FeedbackInput, session: DB, user: USER):
        kind = data.kind.strip()
        message = data.message.strip()
        if kind not in KINDS or not 10 <= len(message) <= 1000:
            raise HTTPException(422, 'Tür veya mesaj geçersiz.')
        row = session.execute(text('''INSERT INTO patikitap.feedback (user_id, kind, message)
            VALUES (CAST(:uid AS uuid), :kind, :message)
            RETURNING id, user_id, kind, message, status, admin_reply, created_at, updated_at'''),
            {'uid': str(user.id), 'kind':kind, 'message':message}).first()
        session.flush()
        return public(row)

    @app.get('/api/me/feedback')
    def my_feedback(session: DB, user: USER):
        rows = session.execute(text('''SELECT id, user_id, kind, message, status, admin_reply, created_at, updated_at
            FROM patikitap.feedback WHERE user_id=CAST(:uid AS uuid)
            ORDER BY created_at DESC LIMIT 100'''), {'uid':str(user.id)}).all()
        return [public(row) for row in rows]

    @app.get('/api/admin/feedback')
    def admin_feedback(session: DB, user: ADMIN):
        rows = session.execute(text('''SELECT id, user_id, kind, message, status, admin_reply, created_at, updated_at
            FROM patikitap.feedback ORDER BY created_at DESC LIMIT 200''')).all()
        return [public(row) for row in rows]

    @app.patch('/api/admin/feedback/{fid}')
    def reply_feedback(fid: int, data: FeedbackReply, session: DB, user: ADMIN):
        if data.status != 'answered':
            raise HTTPException(422, 'Geçersiz durum.')
        reply = data.admin_reply.strip()
        if len(reply) < 3:
            raise HTTPException(422, 'Yanıt en az 3 karakter olmalı.')
        row = session.execute(text('''UPDATE patikitap.feedback
            SET status='answered', admin_reply=:reply, updated_at=NOW()
            WHERE id=:fid RETURNING id, user_id, kind, message, status, admin_reply, created_at, updated_at'''),
            {'fid':fid,'reply':reply}).first()
        if row is None:
            raise HTTPException(404,'Geri bildirim bulunamadı.')
        session.flush()
        return public(row)
