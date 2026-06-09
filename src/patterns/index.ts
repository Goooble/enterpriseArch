import { Pattern } from '../types';

export const patterns: Pattern[] = [
  {
    id: 'booking-flow',
    name: 'Booking Flow',
    description: 'Standard public service appointment scheduler with user identification check.',
    category: 'Citizen Portal',
    nodes: [
      {
        id: 'bk-start',
        type: 'page',
        position: { x: 50, y: 0 },
        data: {
          label: 'Start Booking Portal',
          type: 'page',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          contentBlocks: [
            { id: 'b1', type: 'h1', text: 'Book a Citizen Service Appointment' },
            { id: 'b2', type: 'h2', text: 'Apply for scheduling in minutes' },
            { id: 'b3', type: 'p', text: 'Identify yourself using your Gov.UK Account ID to retrieve booking availability.' }
          ]
        }
      },
      {
        id: 'bk-auth-form',
        type: 'form',
        position: { x: 50, y: 150 },
        data: {
          label: 'Citizen Authentication',
          type: 'form',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          formFields: [
            { id: 'f1', label: 'Government ID Number', type: 'text', placeholder: 'e.g. GB-817290-A', required: true },
            { id: 'f2', label: 'Registered Postcode', type: 'text', placeholder: 'e.g. SW1A 1AA', required: true }
          ]
        }
      },
      {
        id: 'bk-auth-api',
        type: 'api',
        position: { x: 50, y: 300 },
        data: {
          label: 'Verify ID API',
          type: 'api',
          latency: 800,
          failRate: 0.1,
          requiresAuth: false,
          requestFields: [
            { id: 'r1', key: 'citizen_id', value: 'string', inRequest: true },
            { id: 'r2', key: 'postcode', value: 'string', inRequest: true }
          ],
          responseFields: [
            { id: 'p1', key: 'valid', value: 'true' }
          ]
        }
      },
      {
        id: 'bk-decision',
        type: 'decision',
        position: { x: 50, y: 460 },
        data: {
          label: 'ID Validated?',
          type: 'decision',
          latency: 0,
          failRate: 0,
          requiresAuth: false
        }
      },
      {
        id: 'bk-unauthorized',
        type: 'page',
        position: { x: -200, y: 620 },
        data: {
          label: 'Error: Access Denied',
          type: 'page',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          contentBlocks: [
            { id: 'ub1', type: 'h1', text: 'Verification Failed' },
            { id: 'ub2', type: 'p', text: 'The credentials supplied do not match our database records. Please double check and try again later.' }
          ]
        }
      },
      {
        id: 'bk-slot-form',
        type: 'form',
        position: { x: 300, y: 620 },
        data: {
          label: 'Select Core Slot',
          type: 'form',
          latency: 0,
          failRate: 0,
          requiresAuth: true,
          formFields: [
            { id: 'f3', label: 'Acknowledge Department Location', type: 'checkbox', required: true },
            { id: 'f4', label: 'Preferred Booking Time', type: 'text', placeholder: 'e.g. 10:30 AM', required: true }
          ]
        }
      },
      {
        id: 'bk-book-api',
        type: 'api',
        position: { x: 300, y: 770 },
        data: {
          label: 'Submit Booking API',
          type: 'api',
          latency: 1200,
          failRate: 0.05,
          requiresAuth: true,
          requestFields: [
            { id: 'r3', key: 'slot_time', value: 'string', inRequest: true },
            { id: 'r4', key: 'confirmed', value: 'true', inRequest: true }
          ],
          responseFields: [
            { id: 'p2', key: 'booking_reference', value: 'REF-82019' }
          ]
        }
      },
      {
        id: 'bk-notification',
        type: 'notification',
        position: { x: 300, y: 920 },
        data: {
          label: 'Send Booking SMS',
          type: 'notification',
          latency: 1800,
          failRate: 0.02,
          requiresAuth: true
        }
      }
    ],
    edges: [
      { id: 'ebk1', source: 'bk-start', target: 'bk-auth-form' },
      { id: 'ebk2', source: 'bk-auth-form', target: 'bk-auth-api' },
      { id: 'ebk3', source: 'bk-auth-api', target: 'bk-decision' },
      {
        id: 'ebk-yes',
        source: 'bk-decision',
        target: 'bk-slot-form',
        label: 'YES: Validated',
        data: {
          condition: { field: 'valid', operator: '==', value: 'true' }
        },
        style: { stroke: '#d97706', strokeWidth: 3 }
      },
      {
        id: 'ebk-no',
        source: 'bk-decision',
        target: 'bk-unauthorized',
        label: 'Otherwise: Denied'
      },
      { id: 'ebk4', source: 'bk-slot-form', target: 'bk-book-api' },
      { id: 'ebk5', source: 'bk-book-api', target: 'bk-notification' }
    ]
  },
  {
    id: 'verify-id',
    name: 'Secure MFA & Auth Pipeline',
    description: 'High-security multi-factor authentication pipeline with step-up verification rules.',
    category: 'Security & Auth',
    nodes: [
      {
        id: 'vf-login',
        type: 'form',
        position: { x: 100, y: 0 },
        data: {
          label: 'Citizen Login Screen',
          type: 'form',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          formFields: [
            { id: 'vf-f1', label: 'Email Address', type: 'email', placeholder: 'e.g. name@domain.gov.uk', required: true },
            { id: 'vf-f2', label: 'Secrets Phrase', type: 'text', placeholder: 'e.g. Word1-Word2-Word3', required: true }
          ]
        }
      },
      {
        id: 'vf-auth-api',
        type: 'api',
        position: { x: 100, y: 150 },
        data: {
          label: 'Validate Credentials API',
          type: 'api',
          latency: 900,
          failRate: 0.15,
          requiresAuth: false,
          requestFields: [
            { id: 'vf-r1', key: 'email', value: 'string', inRequest: true },
            { id: 'vf-r2', key: 'hashed_pw', value: 'string', inRequest: true }
          ],
          responseFields: [
            { id: 'vf-p1', key: 'requires_mfa', value: 'true' }
          ]
        }
      },
      {
        id: 'vf-decision1',
        type: 'decision',
        position: { x: 100, y: 310 },
        data: {
          label: 'MFA Triggered?',
          type: 'decision',
          latency: 0,
          failRate: 0,
          requiresAuth: false
        }
      },
      {
        id: 'vf-mfa-page',
        type: 'form',
        position: { x: -150, y: 470 },
        data: {
          label: 'MFA SMS Verification',
          type: 'form',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          formFields: [
            { id: 'vf-f3', label: '6-Digit SMS Token', type: 'text', placeholder: 'e.g. 917283', required: true }
          ]
        }
      },
      {
        id: 'vf-mfa-api',
        type: 'api',
        position: { x: -150, y: 620 },
        data: {
          label: 'MFA Verification API',
          type: 'api',
          latency: 1100,
          failRate: 0.05,
          requiresAuth: false,
          requestFields: [
            { id: 'vf-r3', key: 'sms_token', value: 'string', inRequest: true }
          ],
          responseFields: [
            { id: 'vf-p2', key: 'mfa_status', value: 'SUCCESS' }
          ]
        }
      },
      {
        id: 'vf-decision2',
        type: 'decision',
        position: { x: -150, y: 780 },
        data: {
          label: 'MFA Status Block?',
          type: 'decision',
          latency: 0,
          failRate: 0,
          requiresAuth: false
        }
      },
      {
        id: 'vf-dashboard',
        type: 'page',
        position: { x: 350, y: 470 },
        data: {
          label: 'Authorized Dashboard',
          type: 'page',
          latency: 0,
          failRate: 0,
          requiresAuth: true,
          contentBlocks: [
            { id: 'db-b1', type: 'h1', text: 'Service Dashboard Portal' },
            { id: 'db-b2', type: 'h2', text: 'Access Granted Successfully' },
            { id: 'db-b3', type: 'p', text: 'You now have elevated security clearance to edit and submit official documentation.' }
          ]
        }
      },
      {
        id: 'vf-blocked',
        type: 'page',
        position: { x: -400, y: 940 },
        data: {
          label: 'Blocked Attempt Alert',
          type: 'page',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          contentBlocks: [
            { id: 'blk-b1', type: 'h1', text: 'Access Denied & Flagged' },
            { id: 'blk-b2', type: 'p', text: 'The multi-factor confirmation token was invalid. This incident has been logged for security audits.' }
          ]
        }
      },
      {
        id: 'vf-alert-email',
        type: 'notification',
        position: { x: -150, y: 940 },
        data: {
          label: 'Send Lockout Email',
          type: 'notification',
          latency: 500,
          failRate: 0.01,
          requiresAuth: false
        }
      }
    ],
    edges: [
      { id: 'evf1', source: 'vf-login', target: 'vf-auth-api' },
      { id: 'evf2', source: 'vf-auth-api', target: 'vf-decision1' },
      {
        id: 'evf-mfa-yes',
        source: 'vf-decision1',
        target: 'vf-mfa-page',
        label: 'YES: Needs MFA',
        data: {
          condition: { field: 'requires_mfa', operator: '==', value: 'true' }
        },
        style: { stroke: '#d97706', strokeWidth: 3 }
      },
      {
        id: 'evf-mfa-no',
        source: 'vf-decision1',
        target: 'vf-dashboard',
        label: 'NO: Direct Direct Access'
      },
      { id: 'evf4', source: 'vf-mfa-page', target: 'vf-mfa-api' },
      { id: 'evf5', source: 'vf-mfa-api', target: 'vf-decision2' },
      {
        id: 'evf-mfa-success',
        source: 'vf-decision2',
        target: 'vf-dashboard',
        label: 'YES: Token OK',
        data: {
          condition: { field: 'mfa_status', operator: '==', value: 'SUCCESS' }
        },
        style: { stroke: '#d97706', strokeWidth: 3 }
      },
      {
        id: 'evf-mfa-fail',
        source: 'vf-decision2',
        target: 'vf-blocked',
        label: 'Otherwise: Blocked'
      },
      { id: 'evf6', source: 'vf-decision2', target: 'vf-alert-email' }
    ]
  },
  {
    id: 'welfare-tracker',
    name: 'Welfare Eligibility & Grants',
    description: 'Automated municipal fund calculation and verification workflow.',
    category: 'Financial Support',
    nodes: [
      {
        id: 'wf-portal',
        type: 'page',
        position: { x: 150, y: 0 },
        data: {
          label: 'Grant Portal Landing',
          type: 'page',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          contentBlocks: [
            { id: 'wf-b1', type: 'h1', text: 'Municipal Funding & Welfare Portal' },
            { id: 'wf-b2', type: 'p', text: 'Apply for home heating assistance or general localized grants below.' }
          ]
        }
      },
      {
        id: 'wf-form',
        type: 'form',
        position: { x: 150, y: 150 },
        data: {
          label: 'Eligibility Screening Form',
          type: 'form',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          formFields: [
            { id: 'wf-f1', label: 'Household Size', type: 'number', placeholder: 'e.g. 3', required: true },
            { id: 'wf-f2', label: 'Total Annual Income (£)', type: 'number', placeholder: 'e.g. 24000', required: true }
          ]
        }
      },
      {
        id: 'wf-rules-api',
        type: 'api',
        position: { x: 150, y: 300 },
        data: {
          label: 'Check Program Rules API',
          type: 'api',
          latency: 1400,
          failRate: 0.04,
          requiresAuth: false,
          requestFields: [
            { id: 'wf-r1', key: 'household_size', value: 'number', inRequest: true },
            { id: 'wf-r2', key: 'annual_income', value: 'number', inRequest: true }
          ],
          responseFields: [
            { id: 'wf-p1', key: 'eligible', value: 'true' }
          ]
        }
      },
      {
        id: 'wf-decision',
        type: 'decision',
        position: { x: 150, y: 460 },
        data: {
          label: 'Pass Eligibility?',
          type: 'decision',
          latency: 0,
          failRate: 0,
          requiresAuth: false
        }
      },
      {
        id: 'wf-grant-api',
        type: 'api',
        position: { x: 400, y: 620 },
        data: {
          label: 'Calculate Award API',
          type: 'api',
          latency: 1200,
          failRate: 0.05,
          requiresAuth: false,
          requestFields: [
            { id: 'wf-r3', key: 'household_size', value: 'number', inRequest: true }
          ],
          responseFields: [
            { id: 'wf-p2', key: 'grant_amount', value: '£350' }
          ]
        }
      },
      {
        id: 'wf-notify-accept',
        type: 'notification',
        position: { x: 400, y: 770 },
        data: {
          label: 'Email Approved Grant',
          type: 'notification',
          latency: 1000,
          failRate: 0.01,
          requiresAuth: false
        }
      },
      {
        id: 'wf-notify-deny',
        type: 'notification',
        position: { x: -100, y: 620 },
        data: {
          label: 'Email Rejection Notice',
          type: 'notification',
          latency: 1000,
          failRate: 0.01,
          requiresAuth: false
        }
      },
      {
        id: 'wf-appeals-page',
        type: 'page',
        position: { x: -100, y: 770 },
        data: {
          label: 'Review Appeal Instructions',
          type: 'page',
          latency: 0,
          failRate: 0,
          requiresAuth: false,
          contentBlocks: [
            { id: 'ap-b1', type: 'h1', text: 'Eligibility Decision Appeal' },
            { id: 'ap-b2', type: 'p', text: 'If your household has special extenuating circumstances, you can submit supporting paper slips to your localized council offices.' }
          ]
        }
      }
    ],
    edges: [
      { id: 'ewf1', source: 'wf-portal', target: 'wf-form' },
      { id: 'ewf2', source: 'wf-form', target: 'wf-rules-api' },
      { id: 'ewf3', source: 'wf-rules-api', target: 'wf-decision' },
      {
        id: 'ewf-yes',
        source: 'wf-decision',
        target: 'wf-grant-api',
        label: 'YES: Eligible',
        data: {
          condition: { field: 'eligible', operator: '==', value: 'true' }
        },
        style: { stroke: '#d97706', strokeWidth: 3 }
      },
      {
        id: 'ewf-no',
        source: 'wf-decision',
        target: 'wf-notify-deny',
        label: 'NO: Ineligible'
      },
      { id: 'ewf4', source: 'wf-grant-api', target: 'wf-notify-accept' },
      { id: 'ewf5', source: 'wf-notify-deny', target: 'wf-appeals-page' }
    ]
  }
];
