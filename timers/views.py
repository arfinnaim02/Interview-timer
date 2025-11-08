# interview_timer/timers/views.py
from django.shortcuts import render
from django.utils import timezone
from datetime import datetime

def interview(request):
    meet_link = "https://meet.google.com/rtz-mbny-ens"

    # change this:
    # target_naive = datetime(2025, 11, 4, 22, 20, 0)
    # to this:
    target_naive = datetime(2025, 11, 4, 20, 20, 0)  # 11:20 PM Bangladesh time

    target = timezone.make_aware(target_naive, timezone.get_current_timezone())

    return render(request, "timers/interview.html", {
        "title": "Jr. Software Developer – OSSBD",
        "meet_link": meet_link,
        "target": target,
    })
