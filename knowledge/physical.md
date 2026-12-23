---
title: Physical-world capabilities
asks: What are physical-world capabilities? | How does software control devices? | How does he connect software to the physical world? | Has it been tested on real hardware?
terms: physical devices equipment pump mqtt hardware iot print commerce facility world
sources: @appport/physical | https://github.com/rkendel1/appport-services/tree/main/providers/physical || Facility example | https://github.com/rkendel1/appport-services/tree/main/providers/physical/examples/facility
---
The @appport/physical package makes devices, equipment and rooms available as AppPort resources. An application asks a pump to change speed; whether the pump speaks MQTT or HTTP stays in the operator's configuration. If no answer arrives in time the outcome is recorded as unknown, not as a failure to retry. It was tested with a real MQTT broker and simulated devices. No physical hardware has been tested.
