#include "ringBuffers.h"

int circ_buff_push(circ_buff_t *c, uint8_t data) {
    int next_head = (c->head + 1)% c->maxlen; //where head will land

    if (next_head == c->tail) {
        return -1; //buffor dont have empty spaces
    }
    c->buffer[c->head] = data; //c->buffer is pointer to array and in c->head place you push data
    c->head = next_head;
    return 0;
}
//head is like a finger pointing to program "there it is - free memory, with anothers functions call"