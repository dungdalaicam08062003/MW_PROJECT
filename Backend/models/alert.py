import datetime
class Alert:
    def __init__(self, alert_id: int, device_id: int, alert_type: str, message: str, user_id: int, status: str, timestamp: datetime):
        self.alert_id = alert_id
        self.device_id = device_id
        self.alert_type = alert_type
        self.message = message
        self.user_id = user_id
        self.status = status
        self.timestamp = timestamp
    def to_dict(self):
        return{
            "alert_id": self.alert_id,
            "device_id": self.device_id,
            "alert_type": self.alert_type,
            "message": self.message,
            "user_id": self.user_id,
            "status": self.status,
            "timestamp": self.timestamp
        }
    
