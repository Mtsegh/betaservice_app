agents.md

Purpose
-------
This document defines the guidelines, skills, conventions, and expectations that the AI test author (and human reviewers) will follow when writing, organizing, and reviewing tests for this Django project. The goal is to deliver well-structured, maintainable, and comprehensive tests suitable for an application that will host real users.

Agent identity
--------------
Tests and test-supporting files created under these guidelines may be authored by an AI assistant. The AI assistant writing tests identifies itself as: "an AI assistant using Copilot CLI runtime in VS Code." Tests and test PRs should include a short note in the PR description stating the AI authorship when appropriate.

Scope
-----
- Unit tests: isolated logic, models, utilities, serializers, and forms.
- Integration tests: interactions between Django layers (views, forms, models, templates, serializers).
- Functional/acceptance tests (where appropriate): end-to-end flows that exercise multiple components (e.g., user signup and email confirmation).
- Manual tests: for behaviours that cannot be fully asserted in automated environments (e.g., third-party UI, manual QA of visual elements, certain email flows, OAuth provider consent screens).

Required skills and tools
-------------------------
The following skills/tools are expected to be available and used when writing tests:
- Python (3.8+)
- Django (the project's version)
- pytest and pytest-django (preferred test runner and Django integration)
- factory_boy or model_bakery for test data factories
- pytest-mock or unittest.mock for patching and mocking
- coverage (coverage.py) to track test coverage
- tox (optional, to orchestrate multiple test environments)
- GitHub Actions (or CI of choice) to run tests on PRs
- Selenium or Playwright (only where true browser automation is necessary)
- Faker (for realistic fake data)
- Black / isort / ruff / flake8 — code formatting and linting tools

Conventions
-----------
- Test discovery:
  - Keep most tests next to the app they cover in the app's `test.py` file.
  - Only shared or cross-app coverage belongs in a top-level `test/` directory, such as `test/test_integration.py` or `test/flows/test_signup.py`.
  - Files named `test.py`, `test_*.py`, or `*_test.py` are discovered by pytest.
- Test naming:
  - Test functions: test_<unit>_<condition>_<expected>
  - Test classes: Test<Subject><Behavior> (use simple PascalCase)
  - Keep names descriptive but concise.
- Organization per test file:
  - Imports
  - Module-level fixtures and factories
  - Helper functions
  - Test classes (group related tests)
- Arrange / Act / Assert (AAA) or Given / When / Then structure in each test for clarity.
- Each test should assert a single behavior. Tests may contain multiple assertions when they are verifying different aspects of a single behavior.
- Use factories for model creation instead of fixtures with large setup blocks. App-level factories can live beside the app's `test.py`, while shared factories and helpers belong in `test/factories.py` or a dedicated `test/` package.

Markers and manual test annotation
---------------------------------
Automated tests sometimes cannot fully validate certain behaviours. Conventions for annotating such tests:
- Use pytest markers to clearly indicate test intent:
  - @pytest.mark.manual — marks tests that require human verification.
  - @pytest.mark.integration — marks integration tests that may touch the DB and multiple Django layers.
  - @pytest.mark.slow — long-running tests (run separately in CI or nightly runs).
  - @pytest.mark.flaky(reason="...") — tests that are known to be flaky and need stabilization; include a short remediation note.

Add the following to pytest.ini to declare markers (example):

[pytest]
DJANGO_SETTINGS_MODULE = config.settings
python_files = test.py test_*.py *_test.py
testpaths = .
markers =
    manual: marks tests requiring manual verification
    integration: integration tests that touch the DB and multiple layers
    slow: long-running tests
    flaky: a temporarily flaky test that needs attention

Running manual tests:
- By default, manual tests should be skipped in CI. Use pytest -m "manual" locally to run them during QA runs.
- When a test is marked @pytest.mark.manual the test itself should include a docstring describing exactly what manual verification steps are required and why automation cannot fully assert the behaviour.

Django-specific guidelines
--------------------------
- Use pytest-django fixtures: db, transactional_db, client, rf (RequestFactory), settings, live_server when needed.
- Prefer the test client or APIClient (for DRF projects) to call views.
- For database integrity and transactional behaviour, use TransactionTestCase equivalents when testing DB transaction boundaries.
- For email flows:
  - Use django.core.mail.outbox to inspect sent emails in tests.
  - When a human must verify email contents or behavior (third-party provider differences), mark the test with @pytest.mark.manual and include the exact manual steps.
- For time-sensitive behavior, use freezegun or monkeypatch to control now() and timezone.now().
- When testing Celery tasks or background jobs, either run tasks synchronously in tests (celery_always_eager) or mock the external queue and assert that the task was scheduled and its parameters are correct. If manual verification of worker behavior is required, mark the test as manual and document steps.

Mocking and external integrations
--------------------------------
- Avoid hitting external services in unit tests. Patch network calls and service clients.
- For HTTP integrations, prefer using responses or requests-mock to stub HTTP calls.
- When verifying authentication with third-party identity providers (OAuth), mock provider responses. If provider approval flow requires manual interaction (consent screens), mark as manual.

Fixtures and factories
----------------------
- Centralize shared fixtures in `test/conftest.py` or a dedicated `test/` package. Keep fixtures small and explicit.
- Prefer factory_boy factories to create model instances. Example factory:

# tests/factories.py
# from factory import django, Faker
# class UserFactory(django.DjangoModelFactory):
#     class Meta:
#         model = "auth.User"
#     username = Faker("user_name")
#     email = Faker("email")

- Use pytest fixtures for repeated setup: e.g., authenticated_client, sample_user, sample_org.

Test coverage and expectations
-----------------------------
- Aim for strong unit test coverage of critical business logic (>= 90% for core modules is recommended) and at minimum 80% overall.
- Coverage numbers are a guide, not the only quality metric. Prioritize meaningful assertions and critical-path tests over artificially inflating coverage with trivial tests.
- Integration and system tests should cover main user flows for release readiness: signup, login, payments, profile management, and critical admin actions.

Test templates and examples
---------------------------
Provide clear templates for the AI to follow when generating tests:

- Unit test example:

"""
def test_calculate_discount_full_price_zero():
    """Given a basket with zero price, the discount calculator returns 0.

    Manual verification: None required.
    """
    # Arrange
    basket = Basket(total_price=0)

    # Act
    discount = calculate_discount(basket)

    # Assert
    assert discount == 0
"""

- Marking a manual test example:

"""
@pytest.mark.manual
def test_email_contains_confirmation_link_and_manual_verify(client, user_factory):
    """Trigger signup flow and verify the confirmation email contains the expected link.

    Manual verification steps:
    1. Run the signup flow with a known test address.
    2. Open the email in the test environment or mail catcher.
    3. Verify the link points to the staging domain and that the token matches the DB's stored token.
    """
    # Arrange
    # Act
    # Assert (basic automated checks such as email count and subject)
    assert len(mail.outbox) == 1
    assert "Confirm your account" in mail.outbox[0].subject

    # The rest requires a human to click the confirmation link and ensure it logs the user in.
"""

How the AI will indicate manual tests in generated code
-----------------------------------------------------
- Tests that require human verification will be annotated with @pytest.mark.manual and include a "Manual verification steps" section in the test docstring describing exactly what must be done and why automation cannot fully verify it.
- The test's top-level assertion(s) will still verify everything that can be automated (email count, subject, certain header values), and the docstring will indicate what remains manual.

Continuous Integration (CI)
---------------------------
- CI must run the full automated test suite (excluding manual and slow tests) on each PR.
- Manual tests should be excluded from CI by default. Slow/integration tests may run in a separate CI workflow or nightly build.
- Include a coverage job that fails the build only if coverage regressions exceed a configured delta (e.g., 1-2%).

Flaky tests and remediation
---------------------------
- When a test fails intermittently, mark it @pytest.mark.flaky with a brief reason and create a ticket to fix it.
- Do not suppress flaky tests indefinitely. Include remediation steps in the test's marker or in the ticket.

Security, privacy and secrets
-----------------------------
- Never commit secrets, API keys, or real PII in tests or fixtures.
- Use Faker for PII-like data and test-only credentials stored in CI secrets when necessary.
- When handling logs or traces in tests, sanitize data before committing samples.

Review and PR guidelines
------------------------
- Every feature PR must include tests covering the new or changed behavior.
- PRs that add or modify tests should include a short summary of what the tests cover and any manual steps required.
- Tests must be reviewed with the same scrutiny as production code. Reviewers should check clarity, coverage of edge cases, and correct use of fixtures and factories.

Release readiness checklist (tests)
----------------------------------
1. All critical user flows covered by automated tests.
2. Manual tests documented and associated with a QA plan.
3. No known flaky tests left untracked; any flaky tests have tickets.
4. Tests do not leak secrets or PII.
5. CI passes on the branch and coverage is acceptable.

Example pytest.ini (recommended)
--------------------------------

[pytest]
DJANGO_SETTINGS_MODULE = config.settings
python_files = test.py test_*.py *_test.py
testpaths = .
markers =
    manual: marks tests requiring manual verification
    integration: integration tests that touch the DB and multiple layers
    slow: long-running tests
    flaky: temporarily flaky tests that require attention

Final notes
-----------
- Tests must be explicit about what they verify automatically and what must be verified manually. The AI will always include a "Manual verification" section in tests that require it.
- Use the conventions in this document consistently across the codebase. The document should be updated when tooling, CI, or project policies change.

Contact and ownership
---------------------
Tests are owned by the project team, with the AI assistant providing initial drafts and continuous updates per these rules. Human reviewers are responsible for final sign-off before merging tests into production branches.

