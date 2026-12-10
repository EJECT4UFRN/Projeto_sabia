from django.conf import settings
from django.contrib import admin
from django.urls import include, path, re_path
from django.views.static import serve

from .views import saude

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/saude/", saude, name="saude"),
    path("api/auth/", include("usuarios.urls")),
    path("api/", include("perguntas.urls")),
    path("api/", include("quizzes.urls")),
    path("api/", include("partidas.urls")),
    path("api/", include("escola.urls")),
    path("api/", include("materiais.urls")),
]


# Arquivos e capas dos materiais. O static() do Django só serve com DEBUG ligado, e em produção
# os links davam 404 ("material indisponível", capa quebrada).
# shortcut: o próprio Django serve o arquivo; com mais volume, passar para o servidor web ou storage externo.
def midia(request, path):
    return serve(request, path, document_root=settings.MEDIA_ROOT)


urlpatterns += [re_path(r"^media/(?P<path>.*)$", midia)]
