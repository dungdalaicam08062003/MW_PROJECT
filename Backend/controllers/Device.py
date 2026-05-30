from flask import Blueprint, request, jsonify
from services.device import GetAllDevices


bp = Blueprint("device", __name__, url_prefix="/device")

@bp.route("/data", methods=["GET"])
def getDevice():
    listDevices = GetAllDevices()
    devices_dict = [d.to_dict() for d in listDevices]
    return jsonify(devices_dict)
# @bp.route("/upload", methods=["POST"])
# def upload_sensor_data():
#     payload = request.json
#     return jsonify({"status": "ok", "received": payload})
