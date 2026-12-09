require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') })
const request = require('supertest')
const jwt = require('jsonwebtoken')

// Mock mongoose Task.find so the test never touches the real DB
jest.mock('../models/Task', () => ({
    find: jest.fn().mockResolvedValue([])
}))

const app = require('../server')

describe("JWT authentication", () => {

    // no token → 401
    test("should reject req without token", async () => {
        const res = await request(app).get("/tasks/getTask")
        expect(res.statusCode).toBe(401)
    })

    // valid token → 200
    test("allow request with valid token", async () => {
        const validToken = jwt.sign(
            { id: "507f1f77bcf86cd799439011" }, // valid ObjectId shape
            process.env.JWT_SECRET,
        )
        const res = await request(app)
            .get('/tasks/getTask')
            .set('Cookie', [`token=${validToken}`])

        expect(res.statusCode).toBe(200)
        expect(res.body.success).toBe(true)
    })
})
