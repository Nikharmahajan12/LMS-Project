const Course = require("../../models/Course");
const StudentCourses = require("../../models/StudentCourses");

// Get all courses for students with optional filters and sorting
const getAllStudentViewCourses = async (req, res) => {
    try {
        const {
            category = [],
            level = [],
            primaryLanguage = [],
            sortBy = "price-lowtohigh",
        } = req.query;

        console.log(req.query, "req.query");

        let filters = {};
        if (category.length) filters.category = { $in: category.split(",") };
        if (level.length) filters.level = { $in: level.split(",") };
        if (primaryLanguage.length) filters.primaryLanguage = { $in: primaryLanguage.split(",") };

        let sortParam = {};
        switch (sortBy) {
            case "price-lowtohigh":
                sortParam.pricing = 1;
                break;
            case "price-hightolow":
                sortParam.pricing = -1;
                break;
            case "title-atoz":
                sortParam.title = 1;
                break;
            case "title-ztoa":
                sortParam.title = -1;
                break;
            default:
                sortParam.pricing = 1;
                break;
        }

        const coursesList = await Course.find(filters).sort(sortParam);

        res.status(200).json({
            success: true,
            data: coursesList,
        });
    } catch (e) {
        console.error("Error in getAllStudentViewCourses:", e);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// Get details of a single course by ID
const getStudentViewCourseDetails = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ success: false, message: "Missing course ID" });
        }

        const courseDetails = await Course.findById(id);

        if (!courseDetails) {
            return res.status(404).json({
                success: false,
                message: "No course details found",
                data: null,
            });
        }

        res.status(200).json({
            success: true,
            data: courseDetails,
        });
    } catch (e) {
        console.error("Error in getStudentViewCourseDetails:", e);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

// Check if a student has already purchased a course
const checkCoursePurchaseInfo = async (req, res) => {
    try {
        const { id, studentId } = req.params;

        if (!studentId || !id) {
            return res.status(400).json({
                success: false,
                message: "Missing studentId or courseId",
            });
        }

        const studentCourses = await StudentCourses.findOne({ userId: studentId });

        // Safely access courses array
        const courses = studentCourses?.courses || [];

        const ifStudentAlreadyBoughtCurrentCourse =
            courses.findIndex((item) => item.courseId === id) > -1;

        res.status(200).json({
            success: true,
            data: ifStudentAlreadyBoughtCurrentCourse,
        });
    } catch (e) {
        console.error("Error in checkCoursePurchaseInfo:", e);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

module.exports = {
    getAllStudentViewCourses,
    getStudentViewCourseDetails,
    checkCoursePurchaseInfo,
};
