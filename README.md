# XML to UI Parameter Mapper

A professional tool for industrial automation engineers to map XML device configurations into a dynamic, editable UI.

## Features
- **XML Drag-and-Drop**: Easily upload industrial configuration files.
- **Dynamic UI Generation**: Automatically creates form fields based on XML elements and attributes.
- **Parameter Grouping**: Supports logical grouping of parameters for organized editing.
- **Validation**: Built-in validation for numeric ranges (`min`/`max`) and types.
- **Round-Trip Editing**: Edit values in the UI and download the updated XML file.

## How to Run
1. Open `index.html` in any modern web browser.
2. Drag and drop the provided `sample.xml` into the upload zone.
3. Edit the parameters.
4. Click **Download XML** to get your updated configuration.

## XML Schema Support
The mapper expects a structure similar to:
```xml
<device>
  <group name="Group Name">
    <parameter name="Param Name" value="10" unit="C" min="0" max="100" />
  </group>
</device>
```

## Technologies Used
- Vanilla JavaScript
- XML DOMParser API
- FileReader API
- HTML5 & CSS3 (Custom Design System)
