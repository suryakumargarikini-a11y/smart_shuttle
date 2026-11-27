# Waiting for the Shuttle

**Understanding and Improving Campus Mobility at Lovely Professional University**

This proposed study asks how queue time, crowding, exposure to weather and arrival information relate to student satisfaction and punctuality. No field observations, interviews, or centrally collected survey responses are represented in the application. Public reference material and its relevance are listed on the About page.

## Proposed field protocol

Recruit approximately 100 students and rotate observers across stops and peak and off-peak periods for seven days. Record the stop, time block, weather, queue length, passenger arrival time, vehicle arrival, boarding time and any missed boarding. Use a consistent local clock. A rider who leaves before boarding has an incomplete wait. Preserve that event and state how incomplete waits were handled when reporting results.

Invite volunteers to answer the same satisfaction and access questions after their trip and to discuss one difficult decision in the journey. With consent, an anonymous trip code could pair an observed wait with a satisfaction score. Local survey receipts in this prototype do not establish that pairing. Document exclusions, missing values, unusual weather, timetable changes and recruitment patterns.

H₀ assumes zero rank correlation between waiting time and satisfaction. H₁ predicts a negative association. For paired observations, report sample size, mean, median, spread, Spearman's rank correlation and uncertainty. Interpret results by stop and period. Repeated riders and trips sharing a vehicle can introduce dependence. Interview themes should be compared with observed conditions, including cases where riders describe different experiences after similar waits.

## Synthetic analytics dataset

`createDemoTrips()` in `src/analytics.js` uses a fixed seed of 41729 and creates 775 trip rows for 7–13 September 2026. Each day spans 07:00 to 18:00 inclusive. The generator raises demand and changes wait and occupancy distributions at 08:00, 09:00, 16:00 and 17:00. Weekend volumes are scaled down. Satisfaction is partly calculated from wait, then perturbed by generated noise. A pattern visible in these charts reflects those choices and supplies no evidence about an actual LPU rider.

| Field | Definition |
| --- | --- |
| id | Synthetic trip identifier beginning with SIM- |
| date, day, hour, period | Illustrative local date, weekday, hour and grouped daypart |
| stop, usage | Fictional stop and generated rider usage category |
| wait | Whole minutes for the synthetic wait |
| occupancy | Estimated percentage of synthetic capacity in use |
| score | Generated satisfaction score from 1 to 5 |
| late, gps | Generated yes/no indicators for delay and interest in tracking |
| reason | Generated primary pain point, or no concern |

All filters operate on the same rows shown in the CSV. The comparison chart applies hypothetical improvements to the selected baseline. The synthetic “crowded trips” measure uses occupancy of at least 90%. The proposed field overcrowding metric uses actual missed boardings because of a full vehicle, which requires observer records.

## Proposed pilot targets

| Target | Baseline and follow-up measurement |
| --- | --- |
| 30% lower mean wait | Compare minutes from arrival at the queue until boarding in matched stop and time blocks. |
| At least 85% satisfaction | Divide four- and five-star experience ratings by valid ratings, recording the denominator. |
| 25% lower overcrowding rate | Compare the share of observed departures leaving waiting passengers behind because the shuttle is full. |
| 30% lower shuttle-related academic delay rate | Compare the share of surveyed trips reporting a shuttle-related late arrival to class. |
| Improved predictability | Compare median absolute ETA error and the fraction of arrivals within the displayed time window. |

The percentage reductions are relative to baseline. When a baseline rate is zero, report absolute rates and counts. Record weekday, timetable and weather differences before drawing conclusions. Sampling bias, recall errors, a short observation period and the absence of official fleet data limit generalisation.

## Participant data

The four-step survey asks about usage, waiting, frequency satisfaction, lateness, overcrowding, seating, weather, GPS, alerts, overall experience, peak period and suggested improvements. The optional free-text field is limited to 500 characters and asks participants to omit identifying details. Consent is required before writing to local storage.

The browser keeps one response under `shuttlesync.local-survey.v1`. A returning visitor sees the saved receipt and can download or delete it. Anyone using the same browser profile can access it. Other devices, cleared storage and separate profiles can submit again. If storage is unavailable, the participant can download their answers without contributing to a central dataset. There is no researcher database, administrative export or respondent identity check.
