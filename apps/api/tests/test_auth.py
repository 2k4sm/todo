from todo.core.auth import auth_issuer


def test_auth_issuer_is_the_origin_without_the_branch_path() -> None:
    assert (
        auth_issuer("https://ep-rapid-hat-bih7533e.neonauth.c-5.ap-southeast-1.aws.neon.tech/neondb/auth")
        == "https://ep-rapid-hat-bih7533e.neonauth.c-5.ap-southeast-1.aws.neon.tech"
    )
