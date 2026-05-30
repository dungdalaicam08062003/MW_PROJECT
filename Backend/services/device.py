from connectSupabase import supabase
from models.device import Device, Device_data

def CreateDevice(newDevice: Device):
    response = supabase.table("devices").insert(newDevice.to_dict()).execute()
    return response.data

def GetAllDevices():
    response = supabase.table("devices").select("*").execute()
    listDevices = []
    for item in response.data:
        device = Device(
            deviceId= item["device_id"],
            name= item["name"],
            status=item["status"],
            last_seen=item["last_seen"] 
        )
        listDevices.append(device)
    return listDevices

def GetAllDevicesData():
    response = supabase.table("device_data").select("*").execute()
    listDeviceData = []
    for item in response.data:
        device = Device_data(
            deviceId= item["device_id"],
            timestamp=item["timestamp"],
            gps_lat=item["gps_lat"],
            gps_lon=item["gps_lon"],
            status_device=item["status_device"]
        )
        listDeviceData.append(device)
    return listDeviceData