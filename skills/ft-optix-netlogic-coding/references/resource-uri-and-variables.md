# ResourceUri and Variables

## ResourceUri
- Use `FTOptix.Core.ResourceUri` when the API expects a resource path wrapper.
- Read the string path with `.Uri` when you need a plain path.
- Prefer project-relative resource paths when the file belongs to the Optix project.

## Variables
- Use `.Value` for the current value of a variable.
- For structured or more advanced access patterns, follow the current Optix API and the project examples.

## Common usage
- `image.Path = new FTOptix.Core.ResourceUri(variable.Value);`
- `var path = new ResourceUri(variable.Value).Uri;`
