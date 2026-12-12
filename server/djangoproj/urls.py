"""djangoproj URL Configuration

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/3.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.http import HttpResponseServerError
from django.shortcuts import redirect
from django.views.generic import TemplateView


def react_frontend(request, *args, **kwargs):
    build_index = settings.BASE_DIR / 'frontend' / 'build' / 'index.html'
    if build_index.exists():
        return TemplateView.as_view(template_name='index.html')(request)
    if settings.DEBUG:
        return redirect(f'http://localhost:3000{request.path}')
    return HttpResponseServerError('The frontend build is missing.')


urlpatterns = [
    path('admin/', admin.site.urls),
    path('djangoapp/', include('djangoapp.urls')),
    path('', react_frontend),
    path('dealers', react_frontend),
    path('dealer/<int:dealer_id>', react_frontend),
    path('postreview/<int:dealer_id>', react_frontend),
    path('login', react_frontend),
    path('register', react_frontend),
    path('about/', TemplateView.as_view(template_name="About.html"), name="about"),
    path('contact/', TemplateView.as_view(template_name="Contact.html"), name="contact"),
]
