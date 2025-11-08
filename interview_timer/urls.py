# interview_timer/interview_timer/urls.py
from django.contrib import admin
from django.urls import path
from timers.views import interview

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', interview, name='interview'),
]
