from flask import Blueprint, request, jsonify
from services.alert import GetAllAlerts


bp = Blueprint("alerts", __name__, url_prefix="/alerts")

@bp.route("/data", methods=["GET"])
def getAlert():
    listAlerts = GetAllAlerts()
    alerts_dict = [a.to_dict() for a in listAlerts]
    return jsonify(alerts_dict)