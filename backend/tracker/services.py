from django.db.models import Count
from .models import Application


def status_counts(user):
    """Applications per status for one user, including zero counts."""
    counts = {s: 0 for s, _ in Application.Status.choices}
    rows = Application.objects.filter(owner=user).values("status").annotate(n=Count("id"))
    counts.update({r["status"]: r["n"] for r in rows})
    return {"total": sum(counts.values()), "by_status": counts}
