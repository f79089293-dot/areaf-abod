#!/usr/bin/env python3
"""يولّد assets/js/panel-auth.js من متغيّرات البيئة وقت البناء.

كلمة سر حساب اللوحة لا تُكتب في المستودع. على Netlify أضف:
  FIREBASE_PANEL_EMAIL, FIREBASE_PANEL_PASSWORD
في Site settings → Environment variables ثم أعد النشر.

بدونها لا يستطيع الموقع قراءة/كتابة Firestore و RTDB (القواعد ترفض غير المسجّل)
وبالتالي لا تصل أوامر التوجيه من لوحة التحكم.
"""
import json
import os
import pathlib

EMAIL = os.environ.get('FIREBASE_PANEL_EMAIL', '').strip()
PASSWORD = os.environ.get('FIREBASE_PANEL_PASSWORD', '')
OUT = pathlib.Path(__file__).with_name('assets') / 'js' / 'panel-auth.js'

if not EMAIL or not PASSWORD:
    print('panel-auth.js: لم تُضبط FIREBASE_PANEL_EMAIL/PASSWORD — تم تخطّي التوليد.')
    raise SystemExit(0)

OUT.write_text(
    '// ملف مولّد آلياً من متغيّرات البيئة — لا تُعدّله ولا تُلتزمه في Git.\n'
    'window.FIREBASE_PANEL = %s;\n'
    % json.dumps({'email': EMAIL, 'password': PASSWORD}, ensure_ascii=False),
    encoding='utf-8',
)
print('panel-auth.js: تم التوليد (%s)' % EMAIL)
