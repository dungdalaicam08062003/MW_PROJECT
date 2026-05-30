from connectSupabase import supabase
from models.alert import Alert
def CreateAlert(newAlert: Alert):

    response = supabase.table("alerts").insert(newAlert.to_dict()).execute()
    return response.data

def GetAllAlerts():
    response = supabase.table("alerts").select("*").execute()
    listAlerts = []
    for item in response.data:
        alert = Alert(
            alert_id= item["alert_id"],
            device_id=item["device_id"],
            alert_type=item["alert_type"],
            message=item["message"],
            user_id=item["user_id"],
            status=item["status"],
            timestamp=item["timestamp"]
        )
        listAlerts.append(alert)
    return listAlerts