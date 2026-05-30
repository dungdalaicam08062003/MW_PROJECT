import datetime

class Device_data:
    def __init__(self, deviceId: int, timestamp: datetime, gps_lat: float, gps_lon: float, status_device: str):
        self.deviceId = deviceId
        self.timestamp = timestamp
        self.gps_lat = gps_lat
        self.gps_lon = gps_lon
        self.status_device = status_device
   

    def to_dict(self):
        return{
            "device_id": self.deviceId,
            "timestamp": self.timestamp.format(),
            "gps_lat": self.gps_lat,
            "gps_lon":self.gps_lon,
            "status_device": self.status_device
        }
class Device:
    def __init__(self, deviceId: int, name: str, status: str, last_seen: datetime):
        self.deviceId = deviceId
        self.name = name
        self.status = status
        self.last_seen = last_seen


    def to_dict(self):
        return{
            "device_id": self.deviceId,
            "name": self.name,
            "status": self.status,
            "last_seen": self.last_seen.format()
        }
