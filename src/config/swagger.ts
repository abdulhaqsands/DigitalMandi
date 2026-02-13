import { env } from './env';

const API_PREFIX = env.API_PREFIX;

export const swaggerSpec = {
  openapi: '3.0.0',
  info: { title: 'Digital Mandi API', version: '1.0.0', description: 'Auth & profile API for ARTI and USER' },
  servers: [{ url: `http://localhost:${env.PORT}${API_PREFIX}`, description: 'Local' }],
  tags: [{ name: 'Auth', description: 'Authentication & profile' }],
  paths: {
    '/auth/signup/arti': {
      post: {
        tags: ['Auth'],
        summary: 'Signup ARTI',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'phone', 'password', 'nic', 'businessType'],
                properties: {
                  name: { type: 'string' },
                  phone: { type: 'string' },
                  password: { type: 'string', minLength: 8 },
                  nic: { type: 'string' },
                  licenseNumber: { type: 'string' },
                  businessType: { type: 'string', enum: ['ALU', 'PIYAZ', 'FRUIT', 'MIXED'] },
                  shopName: { type: 'string' },
                  shopAddress: { type: 'string' },
                  profileImage: { type: 'string', format: 'uri' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } } },
      },
    },
    '/auth/signup/user': {
      post: {
        tags: ['Auth'],
        summary: 'Signup USER',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'phone', 'password'],
                properties: {
                  name: { type: 'string' },
                  phone: { type: 'string' },
                  password: { type: 'string', minLength: 8 },
                  nic: { type: 'string' },
                  dob: { type: 'string', format: 'date' },
                  profileImage: { type: 'string', format: 'uri' },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Created', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } } },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['phone', 'password', 'role'],
                properties: {
                  phone: { type: 'string' },
                  password: { type: 'string' },
                  role: { type: 'string', enum: ['ARTI', 'USER'] },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } } },
      },
    },
    '/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Refresh access token',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { type: 'object', required: ['refreshToken'], properties: { refreshToken: { type: 'string' } } },
            },
          },
        },
        responses: { 200: { description: 'OK', content: { 'application/json': { schema: { $ref: '#/components/schemas/AuthResponse' } } } } },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Logout',
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: 'OK' } },
      },
    },
    '/auth/reset-password': {
      post: {
        tags: ['Auth'],
        summary: 'Request reset password (sends OTP)',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['phone', 'role'],
                properties: { phone: { type: 'string' }, role: { type: 'string', enum: ['ARTI', 'USER'] } },
              },
            },
          },
        },
        responses: { 200: { description: 'OTP sent' } },
      },
    },
    '/auth/verify-otp': {
      post: {
        tags: ['Auth'],
        summary: 'Verify OTP and set new password',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['phone', 'otp', 'newPassword'],
                properties: {
                  phone: { type: 'string' },
                  otp: { type: 'string', minLength: 6, maxLength: 6 },
                  newPassword: { type: 'string', minLength: 8 },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Password reset' } },
      },
    },
    '/auth/change-password': {
      patch: {
        tags: ['Auth'],
        summary: 'Change password (authenticated)',
        security: [{ BearerAuth: [] }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['currentPassword', 'newPassword'],
                properties: { currentPassword: { type: 'string' }, newPassword: { type: 'string', minLength: 8 } },
              },
            },
          },
        },
        responses: { 200: { description: 'OK' } },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current profile',
        security: [{ BearerAuth: [] }],
        responses: { 200: { description: 'OK' } },
      },
    },
    '/auth/profile': {
      patch: {
        tags: ['Auth'],
        summary: 'Edit profile',
        security: [{ BearerAuth: [] }],
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  nic: { type: 'string' },
                  dob: { type: 'string', format: 'date' },
                  licenseNumber: { type: 'string' },
                  businessType: { type: 'string' },
                  shopName: { type: 'string' },
                  shopAddress: { type: 'string' },
                  profileImage: { type: 'string', format: 'uri' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'OK' } },
      },
    },
  },
  components: {
    securitySchemes: {
      BearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
    },
    schemas: {
      AuthResponse: {
        type: 'object',
        properties: {
          success: { type: 'boolean' },
          data: {
            type: 'object',
            properties: {
              accessToken: { type: 'string' },
              refreshToken: { type: 'string' },
              expiresIn: { type: 'number' },
              user: { type: 'object' },
            },
          },
        },
      },
    },
  },
};
