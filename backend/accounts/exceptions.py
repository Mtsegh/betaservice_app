from django.utils.translation import gettext as _
from rest_framework.exceptions import APIException


class AccountNotRegisteredException(APIException):
    status_code = 404
    default_detail = _("The user is not registered.")
    default_code = "non-registered-user"


class AccountDisabledException(APIException):
    status_code = 403
    default_detail = _("User user is disabled.")
    default_code = "user-disabled"


class InvalidCredentialsException(APIException):
    status_code = 401
    default_detail = _("Wrong email or password.")
    default_code = "invalid-credentials"
