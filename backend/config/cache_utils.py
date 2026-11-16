"""Small helpers shared by the cached public list endpoints."""


def cacheable(data):
    """Convert DRF's ReturnList/ReturnDict into plain containers.

    Cached values may be stored by an in-process cache that hands back the same
    object, so they must never be the serializer's mutable return wrappers.
    """
    if isinstance(data, dict):
        return {key: cacheable(value) for key, value in data.items()}
    if isinstance(data, (list, tuple)):
        return [cacheable(item) for item in data]
    return data
