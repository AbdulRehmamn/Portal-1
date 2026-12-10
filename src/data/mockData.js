/**
 * Realistic US Business SMS Mock Data
 */

export const INITIAL_PHONE_NUMBERS = [
  {
    id: 'num-1',
    number: '+1 (732) 555-0123',
    formatted: '+1 (732) 555-0123',
    rawNumber: '17325550123',
    friendlyName: 'New Jersey Main Line',
    state: 'New Jersey',
    stateCode: 'NJ',
    carrier: 'Bandwidth / Telnyx',
    smsEnabled: true,
    mmsEnabled: true,
    status: 'Active',
    isDefault: true,
    messagesSent: 4820,
    messagesReceived: 2940,
    deliveryRate: '99.1%'
  },
  {
    id: 'num-2',
    number: '+1 (305) 555-0188',
    formatted: '+1 (305) 555-0188',
    rawNumber: '13055550188',
    friendlyName: 'Miami Regional Sales',
    state: 'Florida',
    stateCode: 'FL',
    carrier: 'Twilio / Sinch',
    smsEnabled: true,
    mmsEnabled: true,
    status: 'Active',
    isDefault: false,
    messagesSent: 3410,
    messagesReceived: 1820,
    deliveryRate: '98.5%'
  },
  {
    id: 'num-3',
    number: '+1 (713) 555-0166',
    formatted: '+1 (713) 555-0166',
    rawNumber: '17135550166',
    friendlyName: 'Houston Dispatch & Support',
    state: 'Texas',
    stateCode: 'TX',
    carrier: 'Telnyx',
    smsEnabled: true,
    mmsEnabled: false,
    status: 'Active',
    isDefault: false,
    messagesSent: 2890,
    messagesReceived: 1640,
    deliveryRate: '97.9%'
  },
  {
    id: 'num-4',
    number: '+1 (212) 555-0199',
    formatted: '+1 (212) 555-0199',
    rawNumber: '12125550199',
    friendlyName: 'New York VIP Support',
    state: 'New York',
    stateCode: 'NY',
    carrier: 'Bandwidth',
    smsEnabled: true,
    mmsEnabled: true,
    status: 'Active',
    isDefault: false,
    messagesSent: 1950,
    messagesReceived: 1120,
    deliveryRate: '99.4%'
  }
];

export const INITIAL_TEMPLATES = [
  {
    id: 'tpl-1',
    name: 'Follow Up',
    category: 'Sales',
    body: 'Hi {{firstName}}, just following up regarding our previous conversation. Let me know if I can help!',
    characterCount: 96,
    tags: ['Follow-up', 'Sales']
  },
  {
    id: 'tpl-2',
    name: 'Appointment Reminder',
    category: 'Scheduling',
    body: 'Hi {{firstName}}, this is a reminder regarding your upcoming appointment with {{company}}. Reply 1 to confirm or 2 to reschedule.',
    characterCount: 135,
    tags: ['Appointment', 'Reminder']
  },
  {
    id: 'tpl-3',
    name: 'Introduction',
    category: 'Onboarding',
    body: 'Hi {{firstName}}, thank you for connecting with us at {{company}}. How can we assist you today?',
    characterCount: 94,
    tags: ['Intro', 'Greeting']
  },
  {
    id: 'tpl-4',
    name: 'Service Details & Pricing',
    category: 'Sales',
    body: 'Hi {{firstName}}, here is the information on our premium service tiers. You can review package options and schedule a consultation anytime.',
    characterCount: 147,
    tags: ['Pricing', 'Quote']
  },
  {
    id: 'tpl-5',
    name: 'Payment & Invoice Link',
    category: 'Billing',
    body: 'Hello {{firstName}}, your invoice is ready for review. Please check your secure portal link or reply if you have questions.',
    characterCount: 126,
    tags: ['Billing', 'Invoice']
  },
  {
    id: 'tpl-6',
    name: 'Feedback & Review Request',
    category: 'Support',
    body: 'Hi {{firstName}}, thanks for choosing {{company}}! How was your experience with our team today? We value your feedback.',
    characterCount: 124,
    tags: ['Feedback', 'Review']
  }
];

export const INITIAL_CONTACTS = [
  {
    id: 'c-408',
    name: 'Direct Mobile (+1 408-228-9798)',
    firstName: 'Direct',
    lastName: 'Mobile',
    phone: '+1 (408) 228-9798',
    rawPhone: '14082289798',
    email: 'recipient408@example.com',
    company: 'RapidAPI Recipient',
    state: 'California',
    stateCode: 'CA',
    city: 'San Jose',
    status: 'Active',
    optedOut: false,
    tags: ['Verified Number', 'VIP', 'RapidAPI'],
    notes: 'Configured recipient line for live RapidAPI Telnyx dispatches.',
    firstContact: '2025-05-01T10:00:00Z',
    lastContact: '2025-05-10T11:00:00Z',
    assignedNumber: '+1 (732) 555-0123'
  },
  {
    id: 'c-1',
    name: 'John Smith',
    firstName: 'John',
    lastName: 'Smith',
    phone: '+1 (305) 555-0142',
    rawPhone: '13055550142',
    email: 'john.smith@acmeusa.com',
    company: 'Acme Logistics',
    state: 'Florida',
    stateCode: 'FL',
    city: 'Miami',
    status: 'Lead',
    optedOut: false,
    tags: ['Lead', 'Interested', 'High Priority'],
    notes: 'Inquired about enterprise bulk dispatch. Requested callback on Monday morning.',
    firstContact: '2025-05-01T14:20:00Z',
    lastContact: '2025-05-10T10:24:00Z',
    assignedNumber: '+1 (305) 555-0188'
  },
  {
    id: 'c-2',
    name: 'April Martin',
    firstName: 'April',
    lastName: 'Martin',
    phone: '+1 (713) 555-0198',
    rawPhone: '17135550198',
    email: 'april.m@vertexconsulting.net',
    company: 'Vertex Consulting',
    state: 'Texas',
    stateCode: 'TX',
    city: 'Houston',
    status: 'Customer',
    optedOut: false,
    tags: ['Customer', 'Active', 'VIP'],
    notes: 'Signed contract on May 4th. Account manager: Alex.',
    firstContact: '2025-04-12T09:15:00Z',
    lastContact: '2025-05-09T16:40:00Z',
    assignedNumber: '+1 (713) 555-0166'
  },
  {
    id: 'c-3',
    name: 'Brian Williams',
    firstName: 'Brian',
    lastName: 'Williams',
    phone: '+1 (212) 555-0177',
    rawPhone: '12125550177',
    email: 'bwilliams@capitalgroup.com',
    company: 'Capital Financial Group',
    state: 'New York',
    stateCode: 'NY',
    city: 'New York',
    status: 'Active',
    optedOut: false,
    tags: ['Follow-up', 'Customer'],
    notes: 'Reviewing quarterly messaging volume.',
    firstContact: '2025-03-20T11:00:00Z',
    lastContact: '2025-05-08T14:10:00Z',
    assignedNumber: '+1 (212) 555-0199'
  },
  {
    id: 'c-4',
    name: 'Lisa Thompson',
    firstName: 'Lisa',
    lastName: 'Thompson',
    phone: '+1 (702) 555-0161',
    rawPhone: '17025550161',
    email: 'lisa.t@desertwest.io',
    company: 'Desert West Hospitality',
    state: 'Nevada',
    stateCode: 'NV',
    city: 'Las Vegas',
    status: 'Lead',
    optedOut: false,
    tags: ['Lead', 'Interested'],
    notes: 'Interested in automated SMS reservation reminders.',
    firstContact: '2025-05-06T15:30:00Z',
    lastContact: '2025-05-07T12:00:00Z',
    assignedNumber: '+1 (732) 555-0123'
  },
  {
    id: 'c-5',
    name: 'Mike Turner',
    firstName: 'Mike',
    lastName: 'Turner',
    phone: '+1 (312) 555-0114',
    rawPhone: '13125550114',
    email: 'mturner@midwestfleet.org',
    company: 'Midwest Fleet Services',
    state: 'Illinois',
    stateCode: 'IL',
    city: 'Chicago',
    status: 'Customer',
    optedOut: false,
    tags: ['Customer'],
    notes: 'Driver notification integration verified.',
    firstContact: '2025-04-28T10:05:00Z',
    lastContact: '2025-05-08T09:30:00Z',
    assignedNumber: '+1 (732) 555-0123'
  },
  {
    id: 'c-6',
    name: 'Sarah Miller',
    firstName: 'Sarah',
    lastName: 'Miller',
    phone: '+1 (832) 555-0182',
    rawPhone: '18325550182',
    email: 'sarah.miller@lonestarlegal.com',
    company: 'Lone Star Legal',
    state: 'Texas',
    stateCode: 'TX',
    city: 'Austin',
    status: 'Customer',
    optedOut: false,
    tags: ['Customer', 'VIP'],
    notes: 'Appointment rescheduled for next Thursday.',
    firstContact: '2025-02-14T08:00:00Z',
    lastContact: '2025-05-06T18:22:00Z',
    assignedNumber: '+1 (713) 555-0166'
  },
  {
    id: 'c-7',
    name: 'David Clark',
    firstName: 'David',
    lastName: 'Clark',
    phone: '+1 (415) 555-0133',
    rawPhone: '14155550133',
    email: 'dclark@bayinnovations.tech',
    company: 'Bay Innovations',
    state: 'California',
    stateCode: 'CA',
    city: 'San Francisco',
    status: 'Lead',
    optedOut: false,
    tags: ['Lead', 'Follow-up'],
    notes: 'Requested custom volume tier pricing.',
    firstContact: '2025-05-04T13:40:00Z',
    lastContact: '2025-05-05T17:15:00Z',
    assignedNumber: '+1 (732) 555-0123'
  },
  {
    id: 'c-8',
    name: 'Marcus Vance',
    firstName: 'Marcus',
    lastName: 'Vance',
    phone: '+1 (602) 555-0155',
    rawPhone: '16025550155',
    email: 'mvance@sunbeltproperties.com',
    company: 'Sunbelt Properties',
    state: 'Arizona',
    stateCode: 'AZ',
    city: 'Phoenix',
    status: 'Opted Out',
    optedOut: true,
    tags: ['Opted-Out'],
    notes: 'Contact replied STOP on May 3rd. Messaging blocked automatically for compliance.',
    firstContact: '2025-04-20T10:00:00Z',
    lastContact: '2025-05-03T11:45:00Z',
    assignedNumber: '+1 (732) 555-0123'
  }
];

export const INITIAL_CONVERSATIONS = [
  {
    id: 'conv-408',
    contactId: 'c-408',
    contactName: 'Direct Mobile (+1 408-228-9798)',
    phone: '+1 (408) 228-9798',
    fromNumber: '+1 (732) 555-0123',
    unreadCount: 0,
    state: 'California',
    stateCode: 'CA',
    tags: ['Verified Number', 'VIP'],
    optedOut: false,
    isArchived: false,
    lastMessage: {
      text: 'Direct RapidAPI SMS line ready. Messages sent here will dispatch via Telnyx RapidAPI.',
      timestamp: '2025-05-10T11:00:00Z',
      sender: 'admin',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-408-1',
        sender: 'admin',
        text: 'Direct RapidAPI SMS line ready. Messages sent here will dispatch via Telnyx RapidAPI.',
        timestamp: '2025-05-10T11:00:00Z',
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-1',
    contactId: 'c-1',
    contactName: 'John Smith',
    phone: '+1 (305) 555-0142',
    fromNumber: '+1 (305) 555-0188',
    unreadCount: 1,
    state: 'Florida',
    stateCode: 'FL',
    tags: ['Lead', 'Interested'],
    optedOut: false,
    isArchived: false,
    lastMessage: {
      text: "Thanks! I'll call you back if anything changes.",
      timestamp: '2025-05-10T10:24:00Z',
      sender: 'customer',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-101',
        sender: 'customer',
        text: 'Hi, I received your message. Can you send me more information?',
        timestamp: '2025-05-10T10:15:00Z',
        status: 'delivered'
      },
      {
        id: 'm-102',
        sender: 'admin',
        text: 'Hi John! Yes, we\'re still on for 10:00 AM.',
        timestamp: '2025-05-10T10:16:00Z',
        status: 'delivered'
      },
      {
        id: 'm-103',
        sender: 'customer',
        text: 'Great, see you then!',
        timestamp: '2025-05-10T10:17:00Z',
        status: 'delivered'
      },
      {
        id: 'm-104',
        sender: 'customer',
        text: 'Thanks! I\'ll call you back if anything changes.',
        timestamp: '2025-05-10T10:24:00Z',
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-2',
    contactId: 'c-2',
    contactName: 'April Martin',
    phone: '+1 (713) 555-0198',
    fromNumber: '+1 (713) 555-0166',
    unreadCount: 0,
    state: 'Texas',
    stateCode: 'TX',
    tags: ['Customer', 'Active'],
    optedOut: false,
    isArchived: false,
    lastMessage: {
      text: 'Will do, thank you.',
      timestamp: '2025-05-09T16:40:00Z',
      sender: 'customer',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-201',
        sender: 'admin',
        text: 'Hi April, just checking in regarding the new dispatch setup.',
        timestamp: '2025-05-09T15:30:00Z',
        status: 'delivered'
      },
      {
        id: 'm-202',
        sender: 'customer',
        text: 'Everything is running smoothly! We will let you know if we need extra numbers.',
        timestamp: '2025-05-09T16:15:00Z',
        status: 'delivered'
      },
      {
        id: 'm-203',
        sender: 'admin',
        text: 'Glad to hear that. Have a great weekend!',
        timestamp: '2025-05-09T16:30:00Z',
        status: 'delivered'
      },
      {
        id: 'm-204',
        sender: 'customer',
        text: 'Will do, thank you.',
        timestamp: '2025-05-09T16:40:00Z',
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-3',
    contactId: 'c-3',
    contactName: 'Brian Williams',
    phone: '+1 (212) 555-0177',
    fromNumber: '+1 (212) 555-0199',
    unreadCount: 0,
    state: 'New York',
    stateCode: 'NY',
    tags: ['Follow-up', 'Customer'],
    optedOut: false,
    isArchived: false,
    lastMessage: {
      text: 'Sounds good. See you then!',
      timestamp: '2025-05-08T14:10:00Z',
      sender: 'customer',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-301',
        sender: 'admin',
        text: 'Hello Brian, are you free for a 10-minute briefing call tomorrow at 2 PM EST?',
        timestamp: '2025-05-08T13:45:00Z',
        status: 'delivered'
      },
      {
        id: 'm-302',
        sender: 'customer',
        text: 'Sounds good. See you then!',
        timestamp: '2025-05-08T14:10:00Z',
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-4',
    contactId: 'c-4',
    contactName: 'Lisa Thompson',
    phone: '+1 (702) 555-0161',
    fromNumber: '+1 (732) 555-0123',
    unreadCount: 2,
    state: 'Nevada',
    stateCode: 'NV',
    tags: ['Lead', 'Interested'],
    optedOut: false,
    isArchived: false,
    lastMessage: {
      text: 'Can you send the details?',
      timestamp: '2025-05-07T12:00:00Z',
      sender: 'customer',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-401',
        sender: 'admin',
        text: 'Hi Lisa, thanks for inquiring about our SMS marketing automation platform!',
        timestamp: '2025-05-07T11:20:00Z',
        status: 'delivered'
      },
      {
        id: 'm-402',
        sender: 'customer',
        text: 'I saw your enterprise brochure.',
        timestamp: '2025-05-07T11:58:00Z',
        status: 'delivered'
      },
      {
        id: 'm-403',
        sender: 'customer',
        text: 'Can you send the details?',
        timestamp: '2025-05-07T12:00:00Z',
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-5',
    contactId: 'c-5',
    contactName: 'Mike Turner',
    phone: '+1 (312) 555-0114',
    fromNumber: '+1 (732) 555-0123',
    unreadCount: 0,
    state: 'Illinois',
    stateCode: 'IL',
    tags: ['Customer'],
    optedOut: false,
    isArchived: false,
    lastMessage: {
      text: 'No problem, thanks!',
      timestamp: '2025-05-06T09:30:00Z',
      sender: 'customer',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-501',
        sender: 'admin',
        text: 'Your updated tracking link is active at dispatch.portal/status?id=8921.',
        timestamp: '2025-05-06T09:15:00Z',
        status: 'delivered'
      },
      {
        id: 'm-502',
        sender: 'customer',
        text: 'No problem, thanks!',
        timestamp: '2025-05-06T09:30:00Z',
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-6',
    contactId: 'c-6',
    contactName: 'Sarah Miller',
    phone: '+1 (832) 555-0182',
    fromNumber: '+1 (713) 555-0166',
    unreadCount: 0,
    state: 'Texas',
    stateCode: 'TX',
    tags: ['Customer', 'VIP'],
    optedOut: false,
    isArchived: false,
    lastMessage: {
      text: 'Thursday 3 PM works perfectly for me.',
      timestamp: '2025-05-05T18:22:00Z',
      sender: 'customer',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-601',
        sender: 'admin',
        text: 'Hi Sarah, would you like to reschedule our legal tech review to Thursday at 3 PM?',
        timestamp: '2025-05-05T17:40:00Z',
        status: 'delivered'
      },
      {
        id: 'm-602',
        sender: 'customer',
        text: 'Thursday 3 PM works perfectly for me.',
        timestamp: '2025-05-05T18:22:00Z',
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-7',
    contactId: 'c-7',
    contactName: 'David Clark',
    phone: '+1 (415) 555-0133',
    fromNumber: '+1 (732) 555-0123',
    unreadCount: 1,
    state: 'California',
    stateCode: 'CA',
    tags: ['Lead', 'Follow-up'],
    optedOut: false,
    isArchived: false,
    lastMessage: {
      text: 'What are the volume discounts for >50k texts monthly?',
      timestamp: '2025-05-04T17:15:00Z',
      sender: 'customer',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-701',
        sender: 'admin',
        text: 'Hi David! Thank you for requesting a demo of our SMS portal.',
        timestamp: '2025-05-04T16:00:00Z',
        status: 'delivered'
      },
      {
        id: 'm-702',
        sender: 'customer',
        text: 'What are the volume discounts for >50k texts monthly?',
        timestamp: '2025-05-04T17:15:00Z',
        status: 'delivered'
      }
    ]
  },
  {
    id: 'conv-8',
    contactId: 'c-8',
    contactName: 'Marcus Vance',
    phone: '+1 (602) 555-0155',
    fromNumber: '+1 (732) 555-0123',
    unreadCount: 0,
    state: 'Arizona',
    stateCode: 'AZ',
    tags: ['Opted-Out'],
    optedOut: true,
    isArchived: false,
    lastMessage: {
      text: 'STOP',
      timestamp: '2025-05-03T11:45:00Z',
      sender: 'customer',
      status: 'delivered'
    },
    messages: [
      {
        id: 'm-801',
        sender: 'admin',
        text: 'Hi Marcus, exclusive property listings are available this week in Phoenix.',
        timestamp: '2025-05-03T11:30:00Z',
        status: 'delivered'
      },
      {
        id: 'm-802',
        sender: 'customer',
        text: 'STOP',
        timestamp: '2025-05-03T11:45:00Z',
        status: 'delivered'
      },
      {
        id: 'm-803',
        sender: 'admin',
        text: 'You have successfully opted out. You will not receive any more messages. Reply UNSTOP to re-subscribe.',
        timestamp: '2025-05-03T11:45:05Z',
        status: 'delivered'
      }
    ]
  }
];

export const INITIAL_ANALYTICS = {
  stats: {
    messagesSentToday: 1248,
    messagesReceivedToday: 684,
    deliveryRate: '98.4%',
    failedRate: '1.6%',
    activeConversations: 126,
    avgResponseTime: '2m 14s',
    optOutRate: '0.24%'
  },
  sevenDayVolume: [
    { day: 'Mon', sent: 940, received: 480, failed: 12 },
    { day: 'Tue', sent: 1120, received: 590, failed: 18 },
    { day: 'Wed', sent: 1380, received: 720, failed: 22 },
    { day: 'Thu', sent: 1260, received: 640, failed: 15 },
    { day: 'Fri', sent: 1450, received: 810, failed: 24 },
    { day: 'Sat', sent: 680, received: 340, failed: 8 },
    { day: 'Sun', sent: 510, received: 290, failed: 5 }
  ],
  deliveryBreakdown: [
    { label: 'Delivered', count: 7120, percentage: 98.4, color: '#10B981' },
    { label: 'Failed (Carrier Filter)', count: 82, percentage: 1.1, color: '#EF4444' },
    { label: 'Undelivered (Landline/Invalid)', count: 38, percentage: 0.5, color: '#F59E0B' }
  ],
  hourlyVolume: [
    { hour: '8 AM', count: 42 },
    { hour: '9 AM', count: 98 },
    { hour: '10 AM', count: 184 },
    { hour: '11 AM', count: 215 },
    { hour: '12 PM', count: 160 },
    { hour: '1 PM', count: 190 },
    { hour: '2 PM', count: 245 },
    { hour: '3 PM', count: 210 },
    { hour: '4 PM', count: 175 },
    { hour: '5 PM', count: 120 },
    { hour: '6 PM', count: 68 }
  ]
};

export const INITIAL_SETTINGS = {
  profile: {
    name: 'Alex Johnson',
    email: 'admin@example.com',
    role: 'Super Admin',
    phone: '+1 (732) 555-0123'
  },
  messaging: {
    defaultNumber: '+1 (732) 555-0123',
    charWarningThreshold: 140,
    enableDeliveryAlerts: true,
    enableIncomingAlerts: true,
    autoAppendOptOutHelp: true,
    signature: 'Sent via Admin Portal'
  },
  appearance: {
    theme: 'light'
  }
};
