from django.db import models


class LeadStage(models.TextChoices):
    NEW = "new", "New"
    CONTACTED = "contacted", "Contacted"
    QUALIFIED = "qualified", "Qualified"
    NEGOTIATING = "negotiating", "Negotiating"
    WON = "won", "Won"
    LOST = "lost", "Lost"


class LeadSource(models.TextChoices):
    INBOUND = "inbound", "Inbound"
    OUTBOUND = "outbound", "Outbound"
    REFERRAL = "referral", "Referral"
    PARTNER = "partner", "Partner"
    OTHER = "other", "Other"


class Lead(models.Model):
    name = models.CharField(max_length=200)
    email = models.EmailField(unique=True)
    company = models.CharField(max_length=200)
    title = models.CharField(max_length=200, blank=True)
    source = models.CharField(
        max_length=20,
        choices=LeadSource.choices,
        default=LeadSource.INBOUND,
    )
    stage = models.CharField(
        max_length=20,
        choices=LeadStage.choices,
        default=LeadStage.NEW,
        db_index=True,
    )
    status = models.CharField(max_length=50, blank=True)
    score = models.PositiveSmallIntegerField(default=0)
    notes = models.TextField(blank=True)
    last_contacted_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name
