export function getPermissions(mode: number) {
    const parse = (m: number) => {
        return (m & 4 ? 'r' : '-') + (m & 2 ? 'w' : '-') + (m & 1 ? 'x' : '-');
    };
    return {
        user: parse((mode >> 6) & 7),
        group: parse((mode >> 3) & 7),
        other: parse(mode & 7),
    };
}

export function getType(mode: number): 'd' | '-' | 'l' {
    const dir = 0x4000;
    const link = 0xA000;
    const reg = 0x8000;

    if ((mode & 0xF000) === dir) return 'd';
    if ((mode & 0xF000) === link) return 'l';
    return '-';
}
