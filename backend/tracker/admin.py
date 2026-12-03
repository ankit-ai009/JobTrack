from django.contrib import admin
from .models import Application, Company, Note

admin.site.register([Company, Application, Note])
