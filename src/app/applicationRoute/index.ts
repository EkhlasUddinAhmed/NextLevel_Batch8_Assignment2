import express from 'express';
import studentRouter from '../modules/students/student.router';
import userRouter from '../modules/users/user.router';
import academicSemesterRouter from '../modules/academicSemesters/academicSemester.router';
import academicFacultyRouter from '../modules/AcademicFaculty/academicFaculty.route';
import academicDepartmentRouter from '../modules/AcademicDepartment/academicDepartment.route';
import facultyRouter from '../modules/Faculty/faculty.route';
import adminRouter from '../modules/Admin/admin.route';
import courseRouter from '../modules/Course/course.route';
import semesterRegistrationRouter from '../modules/SemesterRegistration/semesterRegistration.route';
import offeredCourseRouter from '../modules/OfferedCourse/OfferedCourse.route';
import authRouter from '../modules/Auth/Auth.router';
import EnrolledCourseRouter from '../modules/EnrolledCourse/enrolledCourse.route';
const applicationRoute = express.Router();

const allRoutes = [
  {
    path: '/students',
    route: studentRouter,
  },
  {
    path: '/users',
    route: userRouter,
  },
  {
    path: '/academic-semesters',
    route: academicSemesterRouter,
  },
  {
    path: '/academic-faculties',
    route: academicFacultyRouter,
  },
  {
    path: '/academic-departments',
    route: academicDepartmentRouter,
  },
  {
    path: '/faculties',
    route: facultyRouter,
  },
  {
    path: '/admins',
    route: adminRouter,
  },
  {
    path: '/courses',
    route: courseRouter,
  },
  {
    path: '/semester-registrations',
    route: semesterRegistrationRouter,
  },
  {
    path: '/offered-courses',
    route: offeredCourseRouter,
  },
  {
    path: '/auth',
    route: authRouter,
  },
  {
    path: '/enrolled-courses',
    route: EnrolledCourseRouter,
  },
];

allRoutes.forEach((route) => applicationRoute.use(route?.path, route.route));

export default applicationRoute;
