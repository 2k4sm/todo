"""Feature modules. One package per feature, each with the same files:

    models.py      SQLModel tables (table=True)        -> what is stored
    schemas.py     request/response models (SQLModel)  -> what the API speaks
    repository.py  queries only, takes an AsyncSession -> how it is stored
    service.py     business rules, raises core.errors  -> what the product does
    router.py      FastAPI routes, thin                -> HTTP in/out

Calls go one way: router -> service -> repository -> models. Modules talk to
each other only through another module's service, never its repository.
"""
