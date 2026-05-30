from flask import Blueprint, request, jsonify
from services.device import GetAllDevicesData


bp = Blueprint("device_data", __name__, url_prefix="/device_data")

@bp.route("/data", methods=["GET"])
def getDevice():
    listDevicesData = GetAllDevicesData()
    devices_data_dict = [d.to_dict() for d in listDevicesData]
    return jsonify(devices_data_dict)