from .models import AuditLog


class AuditMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        # Capturamos la respuesta primero para asegurar que la acción fue exitosa
        response = self.get_response(request)

        # Solo auditamos acciones de escritura exitosas de usuarios autenticados
        if request.user.is_authenticated and request.method in [
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
        ]:
            # Evitamos auditar el propio log de auditoría o lecturas
            if "/api/audit-logs/" in request.path or "/api/auth/" in request.path:
                return response

            # Si la respuesta es exitosa (2xx)
            if 200 <= response.status_code < 300:
                try:
                    # Intentamos extraer información útil del path
                    path_parts = request.path.strip("/").split("/")
                    table_name = path_parts[-1] if len(path_parts) > 0 else "unknown"

                    # El record_id suele ser el último parte si es un número
                    record_id = 0
                    if path_parts[-1].isdigit():
                        record_id = int(path_parts[-1])
                        if len(path_parts) > 1:
                            table_name = path_parts[-2]

                    # Creamos la entrada en el log
                    AuditLog.objects.create(
                        user=request.user,
                        table_name=table_name.upper(),
                        record_id=record_id,
                        action=request.method,
                        justification=(
                            f"Acción automática vía API: {request.method} "
                            f"en {request.path}"
                        ),
                    )
                except Exception as e:
                    # No queremos que fallas en el log detengan la operación principal
                    print(f"Error en AuditMiddleware: {e}")

        return response
