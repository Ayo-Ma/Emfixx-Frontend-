Example Responses

✅ Success (GET) `/api/assets?page=${page}&pageSize=${pageSize}`
{
  "success": true,
  "message": "Assets fetched successfully",
  "data": {
    "data": [{ "id": 1, "name": "Compressor", "category": "Mechanical" }],
    "pagination": {
      "total": 10,
      "page": 1,
      "pageSize": 10,
      "hasNextPage": false
    },
    "sort": { "sortBy": "name", "order": "asc" }
  },
  "statusCode": 200
}

✅ Created (POST) `/api/assets`
{
  "success": true,
  "message": "Asset created successfully",
  "data": {
    "id": 5,
    "name": "Generator",
    "category": "Electrical",
    "lastUpdated": "2025-11-05T13:00:00Z"
  },
  "statusCode": 201
}

❌ Error `/api/assets`
{
  "success": false,
  "message": "Failed to create asset",
  "data": null,
  "statusCode": 500
}


🧩 Example Responses
✅ GET `/api/assets/${id}`
{
  "success": true,
  "message": "Asset retrieved successfully",
  "data": {
    "id": 3,
    "name": "Compressor Unit",
    "category": "Mechanical",
    "status": "active"
  },
  "statusCode": 200
}

✅ PATCH `/api/assets/${id}`
{
  "success": true,
  "message": "Asset updated successfully",
  "data": {
    "id": 3,
    "name": "Compressor Unit A",
    "lastUpdated": "2025-11-05T13:25:00Z"
  },
  "statusCode": 200
}

✅ DELETE `/api/assets/${id}`
{
  "success": true,
  "message": "Asset deleted successfully",
  "data": {
    "id": 3,
    "name": "Compressor Unit A"
  },
  "statusCode": 200
}

❌ Error  `/api/assets/${id}`
{
  "success": false,
  "message": "Asset not found",
  "data": null,
  "statusCode": 404
}


✅ Success (DELETE) `/api/assets/bulk-delete
{
  "success": true,
  "message": "Assets deleted successfully",
  "data": {
    "deletedCount": 3,
    "remainingCount": 17
  },
  "statusCode": 200
}

✅ Success (PATCH) `/api/assets/bulk-update`
{
  "success": true,
  "message": "Assets updated successfully",
  "data": {
    "updatedCount": 2,
    "totalAssets": 20
  },
  "statusCode": 200
}

❌ Error `/api/assets/bulk-update` or `/api/assets/bulk-update`
{
  "success": false,
  "message": "Invalid or empty 'ids' array",
  "data": null,
  "statusCode": 400
}