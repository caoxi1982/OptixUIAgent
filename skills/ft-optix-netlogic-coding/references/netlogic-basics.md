# NetLogic Basics

## What to assume
- Optix NetLogic code runs as C# inside FT Optix.
- Runtime NetLogics usually inherit from `BaseNetLogic`.
- DesignTime NetLogics are used to automate project editing and model setup.

## Common patterns
- `Start()` and `Stop()` are lifecycle methods for runtime logic.
- `[ExportMethod]` exposes a public method to the UI, other NetLogics, and OPC UA clients.
- `LogicObject`, `Owner`, `Project.Current`, and `InformationModel` are the main entry points for project access.

## Good habits
- Keep lifecycle methods fast.
- Use `[ExportMethod]` only for methods that must be callable from outside the class.
- Put reusable helper logic in plain `public`, `private`, or `internal` methods.
- Use names that match Optix project conventions and keep objects meaningful.
