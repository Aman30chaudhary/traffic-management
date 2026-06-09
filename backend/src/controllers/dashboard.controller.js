const Challan = require("../models/Challan");
const Vehicle = require("../models/Vehicle");
const Camera = require("../models/Camera");
const Event = require("../models/Event");

// GET /api/dashboard/summary
exports.getSummary = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalChallans,
      todayChallans,
      pendingChallans,
      totalRevenue,
      todayRevenue,
      activeCameras,
      blacklistedVehicles,
    ] = await Promise.all([
      Challan.countDocuments(),
      Challan.countDocuments({ createdAt: { $gte: today } }),
      Challan.countDocuments({ status: "pending" }),
      Challan.aggregate([{ $group: { _id: null, total: { $sum: "$fine_amount" } } }]),
      Challan.aggregate([
        { $match: { createdAt: { $gte: today } } },
        { $group: { _id: null, total: { $sum: "$fine_amount" } } },
      ]),
      Camera.countDocuments({ is_active: true }),
      Vehicle.countDocuments({ is_blacklisted: true }),
    ]);

    res.json({
      totalChallans,
      todayChallans,
      pendingChallans,
      totalRevenue: totalRevenue[0]?.total || 0,
      todayRevenue: todayRevenue[0]?.total || 0,
      activeCameras,
      blacklistedVehicles,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/violations-by-type
exports.violationsByType = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - +days * 24 * 60 * 60 * 1000);

    const data = await Challan.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: "$violation_type",
          count: { $sum: 1 },
          revenue: { $sum: "$fine_amount" },
        },
      },
      { $sort: { count: -1 } },
    ]);

    res.json(data);
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/violations-over-time
exports.violationsOverTime = async (req, res, next) => {
  try {
    const { days = 7 } = req.query;
    const since = new Date(Date.now() - +days * 24 * 60 * 60 * 1000);

    const data = await Challan.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            day: { $dayOfMonth: "$createdAt" },
          },
          count: { $sum: 1 },
          revenue: { $sum: "$fine_amount" },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1, "_id.day": 1 } },
    ]);

    res.json(
      data.map(d => ({
        date: `${d._id.year}-${String(d._id.month).padStart(2, "0")}-${String(d._id.day).padStart(2, "0")}`,
        count: d.count,
        revenue: d.revenue,
      }))
    );
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/top-offenders
exports.topOffenders = async (req, res, next) => {
  try {
    const data = await Vehicle.find()
      .sort({ total_violations: -1 })
      .limit(10)
      .select("vehicle_number owner_name total_violations total_fines is_blacklisted");
    res.json(data);
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/camera-stats
exports.cameraStats = async (req, res, next) => {
  try {
    const data = await Challan.aggregate([
      {
        $group: {
          _id: "$camera_id",
          count: { $sum: 1 },
          revenue: { $sum: "$fine_amount" },
        },
      },
      { $sort: { count: -1 } },
    ]);
    res.json(data);
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/hourly-heatmap
exports.hourlyHeatmap = async (req, res, next) => {
  try {
    const { days = 30 } = req.query;
    const since = new Date(Date.now() - +days * 24 * 60 * 60 * 1000);

    const data = await Challan.aggregate([
      { $match: { createdAt: { $gte: since } } },
      {
        $group: {
          _id: {
            hour: { $hour: "$createdAt" },
            dayOfWeek: { $dayOfWeek: "$createdAt" },
          },
          count: { $sum: 1 },
        },
      },
    ]);

    res.json(data);
  } catch (err) {
    next(err);
  }
};

// GET /api/dashboard/command-center
exports.commandCenterSummary = async (req, res, next) => {
  try {
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const [
      openEvents,
      criticalEvents,
      liveFeed,
      hotspotCameras,
      eventBreakdown,
      cameraMap,
    ] = await Promise.all([
      Event.countDocuments({ status: "open" }),
      Event.countDocuments({ severity: "critical", status: { $ne: "resolved" } }),
      Event.find({ occurred_at: { $gte: since } })
        .sort({ occurred_at: -1 })
        .limit(10)
        .select("event_type sub_type severity title location camera_id vehicle_number occurred_at status"),
      Event.aggregate([
        { $match: { occurred_at: { $gte: since }, camera_id: { $ne: null } } },
        {
          $group: {
            _id: "$camera_id",
            events: { $sum: 1 },
            critical: {
              $sum: {
                $cond: [{ $eq: ["$severity", "critical"] }, 1, 0],
              },
            },
          },
        },
        { $sort: { events: -1 } },
        { $limit: 5 },
      ]),
      Event.aggregate([
        { $match: { occurred_at: { $gte: since } } },
        {
          $group: {
            _id: "$event_type",
            count: { $sum: 1 },
          },
        },
        { $sort: { count: -1 } },
      ]),
      Camera.find()
        .select("camera_id name location latitude longitude is_active last_heartbeat")
        .sort({ createdAt: -1 }),
    ]);

    res.json({
      openEvents,
      criticalEvents,
      liveFeed,
      hotspotCameras,
      eventBreakdown,
      cameraMap,
    });
  } catch (err) {
    next(err);
  }
};
