# Project and Node Access

## Read nodes from the model
- Use `Project.Current.Get("path/to/node")` for project nodes.
- Use `Owner.Get("relative/path")` when you are already inside a session-based object.
- Use `InformationModel.Get(nodeId)` when you have a `NodeId` and want the actual node object.

## Read variables
- If the returned node is an `IUAVariable`, read its `.Value`.
- For typed access, cast or use generic access where the API supports it.

## Practical guidance
- Prefer project paths over searching when the node path is known.
- Use `Find` only when you cannot know the path, because it is slower.
- Keep paths aligned with the project tree and use clear names.
