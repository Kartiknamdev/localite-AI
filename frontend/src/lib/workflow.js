export const mockDetectionCatalog = [
  {
    key: 'pothole',
    label: 'Pothole',
    confidence: 0.92,
    severity: 'High',
    authority: 'Municipal Road Maintenance Cell',
    areaType: 'Main Road',
    complaint:
      'I am writing to report a large pothole on the main road near the submitted location. The issue is creating traffic and safety risk for two-wheelers and pedestrians. Kindly prioritize immediate repair and share the expected timeline for resolution.',
    emailSubject: 'Urgent: Pothole Repair Request - Public Safety Risk',
  },
  {
    key: 'garbage',
    label: 'Garbage Overflow',
    confidence: 0.88,
    severity: 'Medium',
    authority: 'Ward Sanitation Department',
    areaType: 'Residential Zone',
    complaint:
      'This is to report overflowing garbage at the submitted location in a residential area. The waste accumulation is causing foul smell and potential health hazards. Please arrange immediate cleaning and regular waste pickup.',
    emailSubject: 'Garbage Overflow Complaint - Sanitation Action Needed',
  },
  {
    key: 'streetlight',
    label: 'Broken Streetlight',
    confidence: 0.9,
    severity: 'Medium',
    authority: 'City Electricity and Lighting Board',
    areaType: 'Public Street',
    complaint:
      'A streetlight at the submitted location appears non-functional, reducing visibility and safety at night. Please inspect and restore the light at the earliest to prevent accidents and security concerns.',
    emailSubject: 'Streetlight Maintenance Request - Safety Concern',
  },
]

export const statusTimeline = [
  { key: 'submitted', label: 'Submitted', done: true },
  { key: 'routed', label: 'Routed To Authority', done: true },
  { key: 'acknowledged', label: 'Acknowledged', done: true },
  { key: 'in_progress', label: 'In Progress', done: false },
  { key: 'resolved', label: 'Resolved', done: false },
]
