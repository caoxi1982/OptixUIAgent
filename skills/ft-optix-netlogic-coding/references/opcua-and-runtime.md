# OPC UA and Runtime Patterns

## OPC UA
- Use Optix OPC UA client and server APIs for reading and writing tags.
- Use `ExportMethod` when exposing methods to OPC UA clients or the UI.
- Keep in mind that some low-level OPC UA features are version-sensitive.

## Runtime vs DesignTime
- Runtime logic can react to live project behavior.
- DesignTime logic is for project generation and editor automation.
- Check whether a pattern only works at runtime before suggesting it.

## Rule of thumb
- Prefer documented, public Optix APIs.
- Call out experimental or low-level APIs explicitly.
